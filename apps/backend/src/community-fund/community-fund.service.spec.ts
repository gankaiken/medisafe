import { CommunityFundService } from "./community-fund.service";

describe("CommunityFundService", () => {
  it("approves an application, writes a ledger entry, and writes an audit log", async () => {
    const postgres = {
      one: jest
        .fn()
        .mockResolvedValueOnce({
          id: "APP-1",
          patientId: "PT-00456",
          applicantName: "Amir",
          amountRequested: 500,
          reason: "Support",
          status: "PENDING",
        })
        .mockResolvedValueOnce({
          id: "APP-1",
          patientId: "PT-00456",
          applicantName: "Amir",
          amountRequested: 500,
          reason: "Support",
          status: "APPROVED",
        }),
      many: jest.fn().mockResolvedValue([]),
      query: jest.fn().mockResolvedValue(undefined),
    };
    const auditLogs = {
      write: jest.fn().mockResolvedValue(undefined),
    };
    const service = new CommunityFundService(postgres as never, auditLogs as never);

    const result = await service.approveApplication("APP-1", {
      approvedBy: "USR-ADMIN",
      note: "Approved for MVP support",
    });

    expect(postgres.query).toHaveBeenCalledTimes(2);
    expect(auditLogs.write).toHaveBeenCalledWith(
      "USR-ADMIN",
      "COMMUNITY_FUND_APPROVED",
      "COMMUNITY_FUND_APPLICATION",
      "APP-1",
      expect.objectContaining({ amountRequested: 500 }),
    );
    expect(result?.status).toBe("APPROVED");
  });
});
