import mqtt from "mqtt";

const deviceId = "SG-00200";
const patientId = "PT-00200";
const topicPrefix = process.env.MQTT_TOPIC_PREFIX ?? "silverguard/readings";
const topic = `${topicPrefix}/${deviceId}`;
const url = process.env.MQTT_URL ?? "mqtt://localhost:1883";

const client = mqtt.connect(url, { reconnectPeriod: 0, connectTimeout: 5000 });

let finished = false;
function finishWithError(message: string) {
  if (finished) return;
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
      patient_id: patientId,
      timestamp: new Date().toISOString(),
      reading_type: "VITALS",
      vitals: {
        bp_systolic: 160,
        bp_diastolic: 90,
        spo2: 95,
        heart_rate: 110,
        temperature: 38.0,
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
      if (finished) return;
      finished = true;
      console.log(`Published mock AMBER reading to ${topic}`);
      client.end();
    },
  );
});

client.on("error", (error) => finishWithError(`MQTT connection error: ${error.message}`));
