import { Body, Controller, Headers, Post } from "@nestjs/common";
import { LinkPatientDto } from "./dto";
import { FamilyService } from "./family.service";

@Controller("family")
export class FamilyController {
  constructor(private readonly familyService: FamilyService) {}

  @Post("patient-links")
  linkPatient(
    @Headers("authorization") authorization: string | undefined,
    @Body() dto: LinkPatientDto,
  ) {
    return this.familyService.linkPatient(authorization, dto.patientId, dto.relationship);
  }
}
