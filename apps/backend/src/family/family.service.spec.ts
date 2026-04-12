import { FamilyService } from "./family.service";

describe("FamilyService", () => {
  it("links a patient to the current family user", async () => {
    const authService = {
      getCurrentUser: jest.fn().mockResolvedValue({
        id: "USR-FAMILY",
        role: "FAMILY",
        linkedPatientIds: [],
      }),
    };
    const usersService = {
      getById: jest.fn().mockResolvedValue({
        id: "USR-FAMILY",
        linkedPatientIds: ["PT-00456"],
      }),
    };
    const postgres = {
      one: jest.fn().mockResolvedValue({ id: "PT-00456" }),
      query: jest.fn().mockResolvedValue(undefined),
    };
    const auditLogs = {
      write: jest.fn().mockResolvedValue(undefined),
    };

    const service = new FamilyService(
      authService as never,
      usersService as never,
      postgres as never,
      auditLogs as never,
    );

    const result = await service.linkPatient("Bearer token", "PT-00456", "Daughter");

    expect(postgres.query).toHaveBeenCalled();
    expect(auditLogs.write).toHaveBeenCalledWith(
      "USR-FAMILY",
      "FAMILY_PATIENT_LINKED",
      "USER",
      "USR-FAMILY",
      expect.objectContaining({ patientId: "PT-00456" }),
    );
    expect(result).toEqual({
      id: "USR-FAMILY",
      linkedPatientIds: ["PT-00456"],
    });
  });
});
