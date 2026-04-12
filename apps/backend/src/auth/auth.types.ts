export type CurrentUser = {
  id: string;
  email: string;
  name: string;
  role: "FAMILY" | "CLINICIAN" | "ADMIN";
  linkedPatientIds: string[];
};
