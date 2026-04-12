import { Module } from "@nestjs/common";
import { AuditLogsModule } from "../audit-logs/audit-logs.module";
import { ConsentRecordsController } from "./consent-records.controller";
import { ConsentRecordsService } from "./consent-records.service";

@Module({
  imports: [AuditLogsModule],
  providers: [ConsentRecordsService],
  controllers: [ConsentRecordsController],
})
export class ConsentRecordsModule {}
