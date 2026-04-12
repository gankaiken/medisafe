import { Body, Controller, Get, Param, Patch } from "@nestjs/common";
import { ResolveAlertDto } from "./dto";
import { AlertsService } from "./alerts.service";

@Controller("alerts")
export class AlertsController {
  constructor(private readonly alertsService: AlertsService) {}

  @Get("queue-preview")
  queuePreview() {
    return this.alertsService.getQueuePreview();
  }

  @Patch(":alertId/resolve")
  resolve(@Param("alertId") alertId: string, @Body() dto: ResolveAlertDto) {
    return this.alertsService.resolve(alertId, dto.resolvedBy, dto.note);
  }
}
