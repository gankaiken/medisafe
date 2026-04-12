import { IsIn, IsOptional, IsString } from "class-validator";

export class CreateConsentRecordDto {
  @IsString()
  patientId!: string;

  @IsString()
  grantedByName!: string;

  @IsString()
  relationship!: string;

  @IsString()
  scope!: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsString()
  actorId!: string;
}

export class UpdateConsentRecordDto {
  @IsIn(["ACTIVE", "REVOKED"])
  status!: "ACTIVE" | "REVOKED";

  @IsOptional()
  @IsString()
  notes?: string;

  @IsString()
  actorId!: string;
}
