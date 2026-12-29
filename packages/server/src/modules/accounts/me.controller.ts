import { Controller, Get } from '@nestjs/common';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';

@Controller('v1/me')
export class MeController {
  @Get()
  me(@Session() { user }: UserSession) {
    return { id: user.id, name: user.name, email: user.email };
  }
}
