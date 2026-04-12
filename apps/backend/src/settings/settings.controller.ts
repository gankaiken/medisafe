import { Body, Controller, Get, Headers, Put } from "@nestjs/common";
import { UpdateNotificationSettingsDto } from "./dto";
import { SettingsService } from "./settings.service";

@Controller("settings")
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get("notifications")
  getNotificationSettings(@Headers("authorization") authorization?: string) {
    return this.settingsService.getNotificationSettings(authorization);
  }

  @Put("notifications")
  updateNotificationSettings(
    @Headers("authorization") authorization: string | undefined,
    @Body() dto: UpdateNotificationSettingsDto,
  ) {
    return this.settingsService.updateNotificationSettings(authorization, dto);
  }
}
