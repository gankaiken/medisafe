import { Module } from "@nestjs/common";
import { AuditLogsModule } from "../audit-logs/audit-logs.module";
import { CommunityFundController } from "./community-fund.controller";
import { CommunityFundService } from "./community-fund.service";

@Module({
  imports: [AuditLogsModule],
  providers: [CommunityFundService],
  controllers: [CommunityFundController],
})
export class CommunityFundModule {}
