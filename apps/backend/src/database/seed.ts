import { createHash, randomUUID } from "crypto";

const digest = (value: string) => createHash("sha256").update(value).digest("hex");

export const buildSeedStatements = () => {
  const adminId = "31a3d8ab-d912-4cf1-83ae-a52cb241f8ab";
  const familyId = "93fb5929-8a64-4108-bacd-b344e6902e7e";

  return [
    {
      text: `
        INSERT OR IGNORE INTO users (id, email, password_hash, full_name, role, linked_patient_ids)
        VALUES ($1, 'admin@silverguard.local', $2, 'Dr. Aina Karim', 'ADMIN', '[]')
      `,
      values: [adminId, digest("SilverGuard123")],
    },
    {
      text: `
        INSERT OR IGNORE INTO users (id, email, password_hash, full_name, role, linked_patient_ids)
        VALUES ($1, 'family@silverguard.local', $2, 'Amir Iskandar', 'FAMILY', '["PT-00100", "PT-00200", "PT-00300"]')
      `,
      values: [familyId, digest("SilverGuard123")],
    },
    {
      text: `
        INSERT OR IGNORE INTO patients (id, full_name, age, gender, city, consent_status)
        VALUES 
          ('PT-00100', 'En. Ahmad bin Abu', 65, 'MALE', 'Kuala Lumpur', 'ACTIVE'),
          ('PT-00200', 'Pn. Siti Aminah', 72, 'FEMALE', 'Subang Jaya', 'ACTIVE'),
          ('PT-00300', 'Mr. Tan Ah Kao', 80, 'MALE', 'Petaling Jaya', 'ACTIVE')
      `,
      values: [],
    },
    {
      text: `
        INSERT OR IGNORE INTO devices (id, patient_id, label, firmware_version, signal_quality, status, last_seen_at)
        VALUES 
          ('SG-00100', 'PT-00100', 'Bedside Hub (Normal)', '1.2.3', 'GOOD', 'ONLINE', CURRENT_TIMESTAMP),
          ('SG-00200', 'PT-00200', 'Bedside Hub (Amber)', '1.2.3', 'GOOD', 'ONLINE', CURRENT_TIMESTAMP),
          ('SG-00300', 'PT-00300', 'Bedside Hub (Red)', '1.2.3', 'GOOD', 'ONLINE', CURRENT_TIMESTAMP)
      `,
      values: [],
    },
    {
      text: `
        INSERT OR IGNORE INTO thresholds (
          patient_id,
          systolic_amber_high, systolic_amber_low, systolic_red_high, systolic_red_low,
          spo2_amber_low, spo2_red_low,
          heart_rate_amber_high, heart_rate_amber_low, heart_rate_red_high, heart_rate_red_low,
          temperature_amber_high, temperature_amber_low, temperature_red_high, temperature_red_low
        )
        VALUES 
          ('PT-00100', 150, 95, 180, 80, 94, 92, 100, 55, 120, 45, 37.5, 36.0, 38.5, 35.0),
          ('PT-00200', 150, 95, 180, 80, 94, 92, 100, 55, 120, 45, 37.5, 36.0, 38.5, 35.0),
          ('PT-00300', 150, 95, 180, 80, 94, 92, 100, 55, 120, 45, 37.5, 36.0, 38.5, 35.0)
      `,
      values: [],
    },
    {
      text: `
        INSERT OR IGNORE INTO consent_records (id, patient_id, granted_by_name, relationship, scope, status, notes)
        VALUES 
          ($1, 'PT-00100', 'Amir Iskandar', 'Son', 'Family monitoring access', 'ACTIVE', 'Initial seeded consent'),
          ($2, 'PT-00200', 'Amir Iskandar', 'Son', 'Family monitoring access', 'ACTIVE', 'Initial seeded consent'),
          ($3, 'PT-00300', 'Amir Iskandar', 'Son', 'Family monitoring access', 'ACTIVE', 'Initial seeded consent')
      `,
      values: ["00000000-0000-0000-0000-000000000010", "00000000-0000-0000-0000-000000000011", "00000000-0000-0000-0000-000000000012"],
    },
    {
      text: `
        INSERT OR IGNORE INTO community_fund_ledger (id, entry_type, amount, reference_type, reference_id)
        VALUES ($1, 'CREDIT', 50000.00, 'SEED', 'INITIAL_BALANCE')
      `,
      values: ["00000000-0000-0000-0000-000000000001"],
    },
    {
      text: `
        INSERT OR IGNORE INTO notification_preferences (user_id, push_enabled, sms_enabled, email_enabled)
        VALUES
          ($1, 1, 0, 1),
          ($2, 1, 0, 1)
      `,
      values: [adminId, familyId],
    },
    {
      text: `
        INSERT OR IGNORE INTO refresh_tokens (id, user_id, token_hash, expires_at)
        VALUES ($1, $2, $3, datetime('now', '+7 days'))
      `,
      values: [randomUUID(), adminId, digest("seed-admin-refresh")],
    },
  ];
};
