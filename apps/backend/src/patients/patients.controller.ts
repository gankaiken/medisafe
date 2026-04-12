import { Body, Controller, Get, Headers, Param, Post } from "@nestjs/common";
import { AuthService } from "../auth/auth.service";
import { CreatePatientDto } from "./dto";
import { PatientsService } from "./patients.service";

@Controller("patients")
export class PatientsController {
  constructor(
    private readonly patientsService: PatientsService,
    private readonly authService: AuthService,
  ) {}

  @Post()
  create(@Body() dto: CreatePatientDto) {
    return this.patientsService.create(dto);
  }

  @Get()
  async list(@Headers("authorization") authorization?: string) {
    const currentUser = await this.authService.getCurrentUser(authorization);
    return this.patientsService.getAll(currentUser);
  }

  @Get(":patientId")
  async getOne(@Param("patientId") patientId: string, @Headers("authorization") authorization?: string) {
    const currentUser = await this.authService.getCurrentUser(authorization);
    return this.patientsService.getOne(patientId, currentUser);
  }

  @Get(":patientId/readings")
  async getReadings(@Param("patientId") patientId: string, @Headers("authorization") authorization?: string) {
    const currentUser = await this.authService.getCurrentUser(authorization);
    return this.patientsService.getReadings(patientId, currentUser);
  }

  @Get(":patientId/readings/latest")
  async getLatest(@Param("patientId") patientId: string, @Headers("authorization") authorization?: string) {
    const currentUser = await this.authService.getCurrentUser(authorization);
    return this.patientsService.getLatestReading(patientId, currentUser);
  }

  @Get(":patientId/alerts")
  async getAlerts(@Param("patientId") patientId: string, @Headers("authorization") authorization?: string) {
    const currentUser = await this.authService.getCurrentUser(authorization);
    return this.patientsService.getAlerts(patientId, currentUser);
  }
}
