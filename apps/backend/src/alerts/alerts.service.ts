import { Injectable } from "@nestjs/common";
import { AlertRecord, DeviceReadingPayload } from "@silverguard/contracts";
import { AuditLogsService } from "../audit-logs/audit-logs.service";
import { InfluxService } from "../database/influx.service";
import { PostgresService } from "../database/postgres.service";
import { ThresholdsService } from "../thresholds/thresholds.service";
import { AlertThresholdRow, evaluateReadingAlerts } from "./alert-rules";
import { AlertQueueService } from "./alert-queue.service";

@Injectable()
export class AlertsService {
  constructor(
    private readonly postgres: PostgresService,
    private readonly influx: InfluxService,
    private readonly thresholdsService: ThresholdsService,
    private readonly auditLogs: AuditLogsService,
    private readonly queue: AlertQueueService,
  ) {}

  async evaluateAndCreate(payload: DeviceReadingPayload) {
    const threshold = (await this.thresholdsService.getByPatientId(payload.patient_id)) as AlertThresholdRow;
    const recentReadings = await this.influx.queryPatientReadings(payload.patient_id, "-30d", 2);
    const candidateAlerts = evaluateReadingAlerts(payload, threshold, recentReadings as DeviceReadingPayload[]);
    const createdAlerts: AlertRecord[] = [];

    for (const alert of candidateAlerts) {
      const existing = await this.postgres.one<{ id: string }>(
        `
          SELECT id
          FROM alerts
          WHERE patient_id = $1 AND rule_code = $2 AND status = 'OPEN'
          LIMIT 1
        `,
        [alert.patientId, alert.ruleCode],
      );
      if (existing) {
        continue;
      }

      await this.postgres.query(
        `
          INSERT INTO alerts (
            id, patient_id, device_id, reading_timestamp, rule_code, severity, message, status
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, 'OPEN')
        `,
        [alert.id, alert.patientId, payload.device_id, payload.timestamp, alert.ruleCode, alert.severity, alert.message],
      );
      this.queue.enqueue(alert);
      createdAlerts.push(alert);
    }

    return createdAlerts;
  }

  async resolve(alertId: string, resolvedBy: string, note?: string) {
    const alert = await this.postgres.one<{
      id: string;
      patientId: string;
      status: "OPEN" | "RESOLVED";
    }>(
      `
        SELECT id, patient_id AS "patientId", status
        FROM alerts
        WHERE id = $1
      `,
      [alertId],
    );
    if (!alert) {
      return null;
    }

    await this.postgres.query(
      `
        UPDATE alerts
        SET status = 'RESOLVED', resolved_at = NOW(), resolved_by = $2, resolution_note = $3
        WHERE id = $1
      `,
      [alertId, resolvedBy, note ?? null],
    );
    await this.auditLogs.write(resolvedBy, "ALERT_RESOLVED", "ALERT", alertId, {
      patientId: alert.patientId,
      note: note ?? null,
    });

    return this.postgres.one(
      `
        SELECT
          id,
          patient_id AS "patientId",
          device_id AS "deviceId",
          reading_timestamp AS "readingTimestamp",
          rule_code AS "ruleCode",
          severity,
          message,
          status,
          created_at AS "createdAt",
          resolved_at AS "resolvedAt",
          resolved_by AS "resolvedBy",
          resolution_note AS "resolutionNote"
        FROM alerts
        WHERE id = $1
      `,
      [alertId],
    );
  }

  getQueuePreview() {
    return this.queue.peek();
  }
}
