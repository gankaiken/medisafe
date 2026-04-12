import { Controller, Get, Param } from "@nestjs/common";
import { DevicesService } from "./devices.service";

@Controller("devices")
export class DevicesController {
  constructor(private readonly devicesService: DevicesService) {}

  @Get(":deviceId")
  getOne(@Param("deviceId") deviceId: string) {
    return this.devicesService.getOne(deviceId);
  }
}
