import { IsOptional, IsString } from "class-validator";

export class LinkPatientDto {
  @IsString()
  patientId!: string;

  @IsOptional()
  @IsString()
  relationship?: string;
}
