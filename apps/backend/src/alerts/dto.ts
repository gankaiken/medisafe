import { IsOptional, IsString } from "class-validator";

export class ResolveAlertDto {
  @IsString()
  resolvedBy!: string;

  @IsOptional()
  @IsString()
  note?: string;
}
