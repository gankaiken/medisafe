import { Global, Module } from "@nestjs/common";
import { InfluxService } from "./influx.service";
import { PostgresService } from "./postgres.service";

@Global()
@Module({
  providers: [PostgresService, InfluxService],
  exports: [PostgresService, InfluxService],
})
export class DatabaseModule {}
