import { IsNumber, IsOptional, IsString, Min } from "class-validator";
import { Type } from "class-transformer";

export class CreateFundApplicationDto {
  @IsString()
  patientId!: string;

  @IsString()
  applicantName!: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  amountRequested!: number;

  @IsString()
  reason!: string;
}

export class ApproveFundApplicationDto {
  @IsString()
  approvedBy!: string;

  @IsOptional()
  @IsString()
  note?: string;
}
