import mqtt from "mqtt";

const deviceId = process.env.MOCK_DEVICE_ID ?? "SG-00123";
const topicPrefix = process.env.MQTT_TOPIC_PREFIX ?? "silverguard/readings";
const topic = `${topicPrefix}/${deviceId}`;
const url = process.env.MQTT_URL ?? "mqtt://localhost:1883";

const client = mqtt.connect(url, {
  reconnectPeriod: 0,
  connectTimeout: 5000,
});

let finished = false;

function finishWithError(message: string) {
  if (finished) {
    return;
  }
  finished = true;
  console.error(message);
  client.end(true);
  process.exitCode = 1;
}

client.on("connect", () => {
  console.log(`Connected to MQTT broker at ${url}`);
  client.publish(
    topic,
    JSON.stringify({
      device_id: deviceId,
      patient_id: "PT-00456",
      timestamp: new Date().toISOString(),
      reading_type: "VITALS",
      vitals: {
        bp_systolic: 148,
        bp_diastolic: 96,
        spo2: 91,
        heart_rate: 116,
        temperature: 38.1,
        fall_detected: false,
      },
      signal_quality: "GOOD",
      firmware_version: "1.2.3",
    }),
    (error) => {
      if (error) {
        finishWithError(`Failed to publish reading to ${topic}: ${error.message}`);
        return;
      }

      if (finished) {
        return;
      }
      finished = true;
      console.log(`Published mock reading to ${topic}`);
      client.end();
    },
  );
});

client.on("error", (error) => {
  finishWithError(
    `MQTT publisher could not connect to ${url}. Make sure Mosquitto is running on port 1883. ${error.message}`.trim(),
  );
});
