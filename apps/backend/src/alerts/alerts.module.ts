import { Module } from "@nestjs/common";
import { AuditLogsModule } from "../audit-logs/audit-logs.module";
import { ThresholdsModule } from "../thresholds/thresholds.module";
import { AlertsController } from "./alerts.controller";
import { AlertQueueService } from "./alert-queue.service";
import { AlertsService } from "./alerts.service";

@Module({
  imports: [ThresholdsModule, AuditLogsModule],
  providers: [AlertQueueService, AlertsService],
  controllers: [AlertsController],
  exports: [AlertsService],
})
export class AlertsModule {}
