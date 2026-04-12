import { Body, Controller, Get, Param, Patch, Post, Query } from "@nestjs/common";
import { ConsentRecordsService } from "./consent-records.service";
import { CreateConsentRecordDto, UpdateConsentRecordDto } from "./dto";

@Controller("consent-records")
export class ConsentRecordsController {
  constructor(private readonly consentRecordsService: ConsentRecordsService) {}

  @Get()
  list(@Query("patientId") patientId?: string) {
    return this.consentRecordsService.list(patientId);
  }

  @Post()
  create(@Body() dto: CreateConsentRecordDto) {
    return this.consentRecordsService.create(dto);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() dto: UpdateConsentRecordDto) {
    return this.consentRecordsService.update(id, dto);
  }
}
