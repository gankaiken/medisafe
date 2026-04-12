import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "fs";
import { dirname, resolve } from "path";
import initSqlJs from "sql.js";
import { POSTGRES_SCHEMA_SQL } from "./schema";
import { buildSeedStatements } from "./seed";

type QueryResultRow = Record<string, unknown>;
type SqlJsStatic = {
  Database: new (data?: Uint8Array) => SqlJsDatabase;
};
type SqlJsDatabase = {
  run: (sql: string, params?: unknown[]) => void;
  prepare: (sql: string) => SqlJsStatement;
  getRowsModified: () => number;
  export: () => Uint8Array;
  close: () => void;
};
type SqlJsStatement = {
  bind: (params?: unknown[]) => void;
  step: () => boolean;
  getAsObject: () => QueryResultRow;
  free: () => void;
};

@Injectable()
export class PostgresService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PostgresService.name);
  private readonly dbPath = process.env.SQLITE_PATH
    ? resolve(process.cwd(), process.env.SQLITE_PATH)
    : resolve(__dirname, "../../silverguard.sqlite");
  private sqlite!: SqlJsStatic;
  private db!: SqlJsDatabase;

  async onModuleInit() {
    this.sqlite = (await initSqlJs({
      locateFile: (file: string) => {
        const distRoot = dirname(require.resolve("sql.js/dist/sql-wasm.js"));
        return resolve(distRoot, file);
      },
    })) as SqlJsStatic;

    if (existsSync(this.dbPath)) {
      const data = readFileSync(this.dbPath);
      this.db = new this.sqlite.Database(new Uint8Array(data));
    } else {
      mkdirSync(dirname(this.dbPath), { recursive: true });
      this.db = new this.sqlite.Database();
    }

    this.db.run("PRAGMA foreign_keys = ON;");
    this.db.run(POSTGRES_SCHEMA_SQL);
    for (const statement of buildSeedStatements()) {
      await this.query(statement.text, statement.values);
    }
    this.persist();
    this.logger.log(`SQLite schema ready at ${this.dbPath}`);
  }

  async onModuleDestroy() {
    this.persist();
    this.db.close();
  }

  async query<T extends QueryResultRow = QueryResultRow>(text: string, values: unknown[] = []) {
    const sql = this.normalizeSql(text);
    const isSelect = /^\s*(select|pragma)\b/i.test(sql);

    if (isSelect) {
      return {
        rows: this.executeSelect<T>(sql, values),
        rowCount: 0,
      };
    }

    this.db.run(sql, this.normalizeValues(values));
    const rowCount = this.db.getRowsModified();
    this.persist();
    return {
      rows: [] as T[],
      rowCount,
    };
  }

  async one<T extends QueryResultRow = QueryResultRow>(text: string, values: unknown[] = []) {
    const rows = this.executeSelect<T>(this.normalizeSql(text), values);
    return rows[0] ?? null;
  }

  async many<T extends QueryResultRow = QueryResultRow>(text: string, values: unknown[] = []) {
    return this.executeSelect<T>(this.normalizeSql(text), values);
  }

  async transaction<T>(run: (client: PostgresService) => Promise<T>): Promise<T> {
    this.db.run("BEGIN");
    try {
      const result = await run(this);
      this.db.run("COMMIT");
      this.persist();
      return result;
    } catch (error) {
      this.db.run("ROLLBACK");
      throw error;
    }
  }

  private executeSelect<T extends QueryResultRow>(sql: string, values: unknown[]) {
    const statement = this.db.prepare(sql);
    statement.bind(this.normalizeValues(values));
    const rows: T[] = [];

    while (statement.step()) {
      rows.push(statement.getAsObject() as T);
    }

    statement.free();
    return rows.map((row) => this.normalizeRow(row));
  }

  private normalizeSql(text: string) {
    return text
      .replace(/\r/g, "")
      .replace(/\bNOW\(\)/g, "CURRENT_TIMESTAMP")
      .replace(/::jsonb/g, "")
      .replace(/::float/g, "")
      .replace(/::text\[\]/g, "")
      .replace(/::text/g, "")
      .replace(/\$\d+/g, "?");
  }

  private normalizeValues(values: unknown[]) {
    return values.map((value) => {
      if (typeof value === "boolean") {
        return value ? 1 : 0;
      }
      if (value === undefined) {
        return null;
      }
      return value;
    });
  }

  private normalizeRow<T extends QueryResultRow>(row: T): T {
    const normalized: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(row)) {
      if (typeof value === "number" && (key.startsWith("is") || key.endsWith("Enabled") || key === "fallDetected")) {
        normalized[key] = value === 1;
        continue;
      }

      normalized[key] = value;
    }

    return normalized as T;
  }

  private persist() {
    mkdirSync(dirname(this.dbPath), { recursive: true });
    writeFileSync(this.dbPath, Buffer.from(this.db.export()));
  }
}
