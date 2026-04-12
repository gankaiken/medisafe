import { SettingsService } from "./settings.service";

describe("SettingsService", () => {
  it("returns saved notification settings for the current user", async () => {
    const authService = {
      getCurrentUser: jest.fn().mockResolvedValue({ id: "USR-FAMILY" }),
    };
    const postgres = {
      one: jest.fn().mockResolvedValue({
        pushEnabled: true,
        smsEnabled: false,
        emailEnabled: true,
      }),
      query: jest.fn().mockResolvedValue(undefined),
    };
    const auditLogs = {
      write: jest.fn().mockResolvedValue(undefined),
    };

    const service = new SettingsService(
      authService as never,
      postgres as never,
      auditLogs as never,
    );

    const result = await service.getNotificationSettings("Bearer token");
    expect(result).toEqual({
      pushEnabled: true,
      smsEnabled: false,
      emailEnabled: true,
    });
  });

  it("updates notification settings and writes an audit log", async () => {
    const authService = {
      getCurrentUser: jest.fn().mockResolvedValue({ id: "USR-FAMILY" }),
    };
    const postgres = {
      one: jest.fn().mockResolvedValue({
        pushEnabled: false,
        smsEnabled: true,
        emailEnabled: true,
      }),
      query: jest.fn().mockResolvedValue(undefined),
    };
    const auditLogs = {
      write: jest.fn().mockResolvedValue(undefined),
    };

    const service = new SettingsService(
      authService as never,
      postgres as never,
      auditLogs as never,
    );

    const result = await service.updateNotificationSettings("Bearer token", {
      pushEnabled: false,
      smsEnabled: true,
      emailEnabled: true,
    });

    expect(postgres.query).toHaveBeenCalled();
    expect(auditLogs.write).toHaveBeenCalledWith(
      "USR-FAMILY",
      "NOTIFICATION_PREFERENCES_UPDATED",
      "USER",
      "USR-FAMILY",
      expect.objectContaining({ smsEnabled: true }),
    );
    expect(result.smsEnabled).toBe(true);
  });
});
