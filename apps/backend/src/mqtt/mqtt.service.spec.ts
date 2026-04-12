import { MqttIngestionService } from "./mqtt.service";

describe("MqttIngestionService", () => {
  it("rejects invalid MQTT payloads", async () => {
    const readingsService = {
      ingest: jest.fn(),
    };
    const service = new MqttIngestionService(readingsService as never);

    const result = await service.processMessage("silverguard/readings/SG-00123", '{"bad":true}');

    expect(result).toBe(false);
    expect(readingsService.ingest).not.toHaveBeenCalled();
  });
});
