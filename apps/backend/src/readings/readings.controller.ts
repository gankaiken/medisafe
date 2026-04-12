import { Body, Controller, Post } from "@nestjs/common";
import { IngestReadingDto } from "./dto";
import { ReadingsService } from "./readings.service";

@Controller("readings")
export class ReadingsController {
  constructor(private readonly readingsService: ReadingsService) {}

  @Post("ingest")
  ingest(@Body() dto: IngestReadingDto) {
    return this.readingsService.ingest(dto);
  }
}
