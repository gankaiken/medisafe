import { Type } from "class-transformer";
import { IsBoolean } from "class-validator";

export class UpdateNotificationSettingsDto {
  @Type(() => Boolean)
  @IsBoolean()
  pushEnabled!: boolean;

  @Type(() => Boolean)
  @IsBoolean()
  smsEnabled!: boolean;

  @Type(() => Boolean)
  @IsBoolean()
  emailEnabled!: boolean;
}
