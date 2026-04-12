import { ConsentRecordsService } from "./consent-records.service";

describe("ConsentRecordsService", () => {
  it("creates a consent record and writes an audit log", async () => {
    const created = {
      id: "CONS-1",
      patientId: "PT-00456",
      status: "ACTIVE",
    };
    const postgres = {
      query: jest.fn().mockResolvedValue(undefined),
      one: jest.fn().mockResolvedValue(created),
    };
    const auditLogs = {
      write: jest.fn().mockResolvedValue(undefined),
    };
    const service = new ConsentRecordsService(postgres as never, auditLogs as never);

    const result = await service.create({
      patientId: "PT-00456",
      grantedByName: "Amir Iskandar",
      relationship: "Son",
      scope: "Family monitoring access",
      notes: "Verbal confirmation",
      actorId: "USR-FAMILY",
    });

    expect(postgres.query).toHaveBeenCalled();
    expect(auditLogs.write).toHaveBeenCalledWith(
      "USR-FAMILY",
      "CONSENT_RECORD_CREATED",
      "CONSENT_RECORD",
      expect.any(String),
      expect.objectContaining({ patientId: "PT-00456" }),
    );
    expect(result).toEqual(created);
  });
});
