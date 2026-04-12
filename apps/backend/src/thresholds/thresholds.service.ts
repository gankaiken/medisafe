import { BadRequestException, Injectable } from "@nestjs/common";
import { ThresholdRecord } from "@silverguard/contracts";
import { AuditLogsService } from "../audit-logs/audit-logs.service";
import { PostgresService } from "../database/postgres.service";
import { DEFAULT_THRESHOLDS } from "./defaults";
import { UpdateThresholdsDto } from "./dto";

@Injectable()
export class ThresholdsService {
  constructor(
    private readonly postgres: PostgresService,
    private readonly auditLogs: AuditLogsService,
  ) {}

  async getByPatientId(patientId: string): Promise<ThresholdRecord> {
    const row = await this.postgres.one(
      `
        SELECT
          patient_id AS "patientId",
          systolic_amber_high AS "systolicAmberHigh",
          systolic_amber_low AS "systolicAmberLow",
          systolic_red_high AS "systolicRedHigh",
          systolic_red_low AS "systolicRedLow",
          spo2_amber_low AS "spo2AmberLow",
          spo2_red_low AS "spo2RedLow",
          heart_rate_amber_high AS "heartRateAmberHigh",
          heart_rate_amber_low AS "heartRateAmberLow",
          heart_rate_red_high AS "heartRateRedHigh",
          heart_rate_red_low AS "heartRateRedLow",
          temperature_amber_high::float AS "temperatureAmberHigh",
          temperature_amber_low::float AS "temperatureAmberLow",
          temperature_red_high::float AS "temperatureRedHigh",
          temperature_red_low::float AS "temperatureRedLow"
        FROM thresholds
        WHERE patient_id = $1
      `,
      [patientId],
    );
    return (row as unknown as ThresholdRecord | null) ?? { ...DEFAULT_THRESHOLDS, patientId };
  }

  async update(patientId: string, dto: UpdateThresholdsDto, updatedBy: string) {
    this.assertValid(dto);
    await this.postgres.query(
      `
        INSERT INTO thresholds (
          patient_id,
          systolic_amber_high, systolic_amber_low, systolic_red_high, systolic_red_low,
          spo2_amber_low, spo2_red_low,
          heart_rate_amber_high, heart_rate_amber_low, heart_rate_red_high, heart_rate_red_low,
          temperature_amber_high, temperature_amber_low, temperature_red_high, temperature_red_low,
          updated_at
        )
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,NOW())
        ON CONFLICT (patient_id) DO UPDATE SET
          systolic_amber_high = EXCLUDED.systolic_amber_high,
          systolic_amber_low = EXCLUDED.systolic_amber_low,
          systolic_red_high = EXCLUDED.systolic_red_high,
          systolic_red_low = EXCLUDED.systolic_red_low,
          spo2_amber_low = EXCLUDED.spo2_amber_low,
          spo2_red_low = EXCLUDED.spo2_red_low,
          heart_rate_amber_high = EXCLUDED.heart_rate_amber_high,
          heart_rate_amber_low = EXCLUDED.heart_rate_amber_low,
          heart_rate_red_high = EXCLUDED.heart_rate_red_high,
          heart_rate_red_low = EXCLUDED.heart_rate_red_low,
          temperature_amber_high = EXCLUDED.temperature_amber_high,
          temperature_amber_low = EXCLUDED.temperature_amber_low,
          temperature_red_high = EXCLUDED.temperature_red_high,
          temperature_red_low = EXCLUDED.temperature_red_low,
          updated_at = NOW()
      `,
      [
        patientId,
        dto.systolicAmberHigh,
        dto.systolicAmberLow,
        dto.systolicRedHigh,
        dto.systolicRedLow,
        dto.spo2AmberLow,
        dto.spo2RedLow,
        dto.heartRateAmberHigh,
        dto.heartRateAmberLow,
        dto.heartRateRedHigh,
        dto.heartRateRedLow,
        dto.temperatureAmberHigh,
        dto.temperatureAmberLow,
        dto.temperatureRedHigh,
        dto.temperatureRedLow,
      ],
    );
    await this.auditLogs.write(updatedBy, "THRESHOLD_UPDATED", "THRESHOLD", patientId, {
      updatedFields: [
        "systolicAmberHigh",
        "systolicAmberLow",
        "systolicRedHigh",
        "systolicRedLow",
        "spo2AmberLow",
        "spo2RedLow",
        "heartRateAmberHigh",
        "heartRateAmberLow",
        "heartRateRedHigh",
        "heartRateRedLow",
        "temperatureAmberHigh",
        "temperatureAmberLow",
        "temperatureRedHigh",
        "temperatureRedLow",
      ],
    });
    return this.getByPatientId(patientId);
  }

  private assertValid(dto: UpdateThresholdsDto) {
    if (!(dto.systolicRedLow < dto.systolicAmberLow && dto.systolicAmberLow < dto.systolicAmberHigh && dto.systolicAmberHigh < dto.systolicRedHigh)) {
      throw new BadRequestException("Systolic thresholds must be ordered red low < amber low < amber high < red high");
    }
    if (!(dto.spo2RedLow < dto.spo2AmberLow)) {
      throw new BadRequestException("SpO2 thresholds must be ordered red low < amber low");
    }
    if (!(dto.heartRateRedLow < dto.heartRateAmberLow && dto.heartRateAmberLow < dto.heartRateAmberHigh && dto.heartRateAmberHigh < dto.heartRateRedHigh)) {
      throw new BadRequestException("Heart rate thresholds must be ordered red low < amber low < amber high < red high");
    }
    if (!(dto.temperatureRedLow < dto.temperatureAmberLow && dto.temperatureAmberLow < dto.temperatureAmberHigh && dto.temperatureAmberHigh < dto.temperatureRedHigh)) {
      throw new BadRequestException("Temperature thresholds must be ordered red low < amber low < amber high < red high");
    }
  }
}
