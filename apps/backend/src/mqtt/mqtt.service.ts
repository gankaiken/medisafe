import { Injectable, Logger, OnModuleInit } from "@nestjs/common";
import { plainToInstance } from "class-transformer";
import { validateSync } from "class-validator";
import mqtt from "mqtt";
import { IngestReadingDto } from "../readings/dto";
import { ReadingsService } from "../readings/readings.service";

@Injectable()
export class MqttIngestionService implements OnModuleInit {
  private readonly logger = new Logger(MqttIngestionService.name);

  constructor(private readonly readingsService: ReadingsService) {}

  onModuleInit() {
    const url = process.env.MQTT_URL ?? "mqtt://localhost:1883";
    const topicPrefix = process.env.MQTT_TOPIC_PREFIX ?? "silverguard/readings";
    const topicPattern = `${topicPrefix}/+`;
    const client = mqtt.connect(url);

    client.on("connect", () => {
      this.logger.log(`Connected to MQTT broker at ${url}`);
      client.subscribe(topicPattern, (error) => {
        if (error) {
          this.logger.error(`Failed to subscribe to ${topicPattern}`);
          return;
        }
        this.logger.log(`Subscribed to ${topicPattern}`);
      });
    });

    client.on("error", (error) => {
      this.logger.error(`MQTT connection error: ${error.message}`);
    });

    client.on("message", async (topic, message) => {
      const ok = await this.processMessage(topic, message.toString());
      if (ok) {
        this.logger.log(`Processed reading from ${topic}`);
      }
    });
  }

  async processMessage(topic: string, rawPayload: string) {
    try {
      const parsed = JSON.parse(rawPayload) as Record<string, unknown>;
      const dto = plainToInstance(IngestReadingDto, parsed);
      const errors = validateSync(dto, {
        whitelist: true,
        forbidNonWhitelisted: true,
      });
      if (errors.length > 0) {
        this.logger.error("Rejected malformed MQTT payload");
        return false;
      }

      const topicDeviceId = topic.split("/").at(-1);
      if (topicDeviceId !== dto.device_id) {
        this.logger.warn("MQTT topic device id mismatch");
        return false;
      }

      await this.readingsService.ingest(dto);
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown MQTT ingestion error";
      this.logger.error(`Rejected MQTT payload: ${message}`);
      return false;
    }
  }
}
