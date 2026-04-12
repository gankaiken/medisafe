import { Type } from "class-transformer";
import { IsNumber, IsString, ValidateNested } from "class-validator";

export class UpdateThresholdsDto {
  @Type(() => Number)
  @IsNumber()
  systolicAmberHigh!: number;

  @Type(() => Number)
  @IsNumber()
  systolicAmberLow!: number;

  @Type(() => Number)
  @IsNumber()
  systolicRedHigh!: number;

  @Type(() => Number)
  @IsNumber()
  systolicRedLow!: number;

  @Type(() => Number)
  @IsNumber()
  spo2AmberLow!: number;

  @Type(() => Number)
  @IsNumber()
  spo2RedLow!: number;

  @Type(() => Number)
  @IsNumber()
  heartRateAmberHigh!: number;

  @Type(() => Number)
  @IsNumber()
  heartRateAmberLow!: number;

  @Type(() => Number)
  @IsNumber()
  heartRateRedHigh!: number;

  @Type(() => Number)
  @IsNumber()
  heartRateRedLow!: number;

  @Type(() => Number)
  @IsNumber()
  temperatureAmberHigh!: number;

  @Type(() => Number)
  @IsNumber()
  temperatureAmberLow!: number;

  @Type(() => Number)
  @IsNumber()
  temperatureRedHigh!: number;

  @Type(() => Number)
  @IsNumber()
  temperatureRedLow!: number;
}

export class ThresholdUpdateRequestDto {
  @Type(() => UpdateThresholdsDto)
  @ValidateNested()
  thresholds!: UpdateThresholdsDto;

  @IsString()
  updatedBy!: string;
}
