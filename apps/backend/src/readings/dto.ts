import { Type } from "class-transformer";
import {
  IsBoolean,
  IsIn,
  IsISO8601,
  IsInt,
  IsNumber,
  IsObject,
  IsString,
  Min,
  ValidateNested,
} from "class-validator";

class VitalsDto {
  @IsInt()
  @Min(1)
  bp_systolic!: number;

  @IsInt()
  @Min(1)
  bp_diastolic!: number;

  @IsInt()
  @Min(1)
  spo2!: number;

  @IsInt()
  @Min(1)
  heart_rate!: number;

  @IsNumber()
  temperature!: number;

  @IsBoolean()
  fall_detected!: boolean;
}

export class IngestReadingDto {
  @IsString()
  device_id!: string;

  @IsString()
  patient_id!: string;

  @IsISO8601()
  timestamp!: string;

  @IsIn(["VITALS"])
  reading_type!: "VITALS";

  @IsObject()
  @ValidateNested()
  @Type(() => VitalsDto)
  vitals!: VitalsDto;

  @IsIn(["GOOD", "FAIR", "POOR"])
  signal_quality!: "GOOD" | "FAIR" | "POOR";

  @IsString()
  firmware_version!: string;
}
