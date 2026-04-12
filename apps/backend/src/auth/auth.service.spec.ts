import { AuthService } from "./auth.service";

describe("AuthService", () => {
  it("returns current user from a valid bearer token", async () => {
    const jwtService = {
      verifyAsync: jest.fn().mockResolvedValue({ sub: "USR-FAMILY" }),
    };
    const postgres = {
      one: jest.fn().mockResolvedValue({
        id: "USR-FAMILY",
        email: "family@silverguard.local",
        password_hash: "hash",
        full_name: "Amir Iskandar",
        role: "FAMILY",
        linked_patient_ids: ["PT-00456"],
      }),
      query: jest.fn(),
    };

    const service = new AuthService(jwtService as never, postgres as never);
    const user = await service.getCurrentUser("Bearer access-token");

    expect(jwtService.verifyAsync).toHaveBeenCalled();
    expect(user).toEqual({
      id: "USR-FAMILY",
      email: "family@silverguard.local",
      name: "Amir Iskandar",
      role: "FAMILY",
      linkedPatientIds: ["PT-00456"],
    });
  });
});
