import {
  Body,
  Controller,
  HttpCode,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard, type RequestDenganUser } from '../auth/jwt-auth.guard';
import { AiService } from './ai.service';
import { MenuDraftDto } from './dto/menu-draft.dto';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('menu-draft')
  @HttpCode(200)
  buatDraftMenu(@Body() dto: MenuDraftDto, @Req() req: RequestDenganUser) {
    return this.aiService.buatDraftMenu(dto.teks, req.user.sub);
  }
}
