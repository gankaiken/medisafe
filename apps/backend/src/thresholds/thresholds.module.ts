import { Module } from "@nestjs/common";
import { AuditLogsModule } from "../audit-logs/audit-logs.module";
import { ThresholdsController } from "./thresholds.controller";
import { ThresholdsService } from "./thresholds.service";

@Module({
  imports: [AuditLogsModule],
  providers: [ThresholdsService],
  controllers: [ThresholdsController],
  exports: [ThresholdsService],
})
export class ThresholdsModule {}
