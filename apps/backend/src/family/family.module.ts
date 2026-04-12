import { Module } from "@nestjs/common";
import { AuditLogsModule } from "../audit-logs/audit-logs.module";
import { AuthModule } from "../auth/auth.module";
import { UsersModule } from "../users/users.module";
import { FamilyController } from "./family.controller";
import { FamilyService } from "./family.service";

@Module({
  imports: [AuthModule, UsersModule, AuditLogsModule],
  providers: [FamilyService],
  controllers: [FamilyController],
})
export class FamilyModule {}
