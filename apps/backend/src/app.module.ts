import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AlertsModule } from "./alerts/alerts.module";
import { AuthModule } from "./auth/auth.module";
import { AuditLogsModule } from "./audit-logs/audit-logs.module";
import { CommunityFundModule } from "./community-fund/community-fund.module";
import { ConsentRecordsModule } from "./consent-records/consent-records.module";
import { DatabaseModule } from "./database/database.module";
import { DevicesModule } from "./devices/devices.module";
import { FamilyModule } from "./family/family.module";
import { MqttModule } from "./mqtt/mqtt.module";
import { PatientsModule } from "./patients/patients.module";
import { ReadingsModule } from "./readings/readings.module";
import { SettingsModule } from "./settings/settings.module";
import { ThresholdsModule } from "./thresholds/thresholds.module";
import { UsersModule } from "./users/users.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    AuthModule,
    AuditLogsModule,
    UsersModule,
    PatientsModule,
    DevicesModule,
    FamilyModule,
    SettingsModule,
    ThresholdsModule,
    AlertsModule,
    ReadingsModule,
    MqttModule,
    ConsentRecordsModule,
    CommunityFundModule,
  ],
})
export class AppModule {}
