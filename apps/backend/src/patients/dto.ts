import { IsIn, IsInt, IsString, Min } from "class-validator";

export class CreatePatientDto {
  @IsString()
  fullName!: string;

  @IsInt()
  @Min(1)
  age!: number;

  @IsIn(["MALE", "FEMALE"])
  gender!: "MALE" | "FEMALE";

  @IsString()
  city!: string;

  @IsString()
  deviceId!: string;
}
