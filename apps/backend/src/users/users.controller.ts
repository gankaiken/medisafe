import { Controller, Get, Headers, UnauthorizedException } from "@nestjs/common";
import { AuthService } from "../auth/auth.service";
import { UsersService } from "./users.service";

@Controller("users")
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly authService: AuthService,
  ) {}

  @Get()
  list() {
    return this.usersService.getAll();
  }

  @Get("me")
  async me(@Headers("authorization") authorization?: string) {
    const currentUser = await this.authService.getCurrentUser(authorization);
    if (!currentUser) {
      throw new UnauthorizedException("Missing or invalid access token");
    }
    return this.usersService.getById(currentUser.id);
  }
}
