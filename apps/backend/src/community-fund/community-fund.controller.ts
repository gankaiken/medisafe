import { Body, Controller, Get, Param, Patch, Post } from "@nestjs/common";
import { ApproveFundApplicationDto, CreateFundApplicationDto } from "./dto";
import { CommunityFundService } from "./community-fund.service";

@Controller("community-fund")
export class CommunityFundController {
  constructor(private readonly communityFundService: CommunityFundService) {}

  @Get("applications")
  listApplications() {
    return this.communityFundService.listApplications();
  }

  @Post("applications")
  createApplication(@Body() dto: CreateFundApplicationDto) {
    return this.communityFundService.createApplication(dto);
  }

  @Patch("applications/:id/approve")
  approveApplication(@Param("id") id: string, @Body() dto: ApproveFundApplicationDto) {
    return this.communityFundService.approveApplication(id, dto);
  }

  @Get("balance")
  getBalance() {
    return this.communityFundService.getBalance();
  }

  @Get("ledger")
  getLedger() {
    return this.communityFundService.getLedger();
  }
}
