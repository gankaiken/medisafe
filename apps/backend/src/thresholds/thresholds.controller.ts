import { Body, Controller, Get, Param, Put } from "@nestjs/common";
import { ThresholdUpdateRequestDto } from "./dto";
import { ThresholdsService } from "./thresholds.service";

@Controller("thresholds")
export class ThresholdsController {
  constructor(private readonly thresholdsService: ThresholdsService) {}

  @Get(":patientId")
  getByPatientId(@Param("patientId") patientId: string) {
    return this.thresholdsService.getByPatientId(patientId);
  }

  @Put(":patientId")
  update(@Param("patientId") patientId: string, @Body() dto: ThresholdUpdateRequestDto) {
    return this.thresholdsService.update(patientId, dto.thresholds, dto.updatedBy);
  }
}
