import {
  Body,
  Controller,
  Param,
  Post,
  UseGuards,
  UsePipes,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { Public } from './decorators/public.decorator';
import { AtGuard } from './guards/at.guard';
import { Prisma } from '../generated/client';
import { ZodValidationPipe } from '../pipes/zod-validation.pipe';
import { activateUserSchema, signUpSchema } from '../../utils/validation';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // auth/signup
  @Public()
  @Post('signup')
  @UsePipes(new ZodValidationPipe(signUpSchema))
  async SignUp(@Body() createAuthDto: Prisma.AuthCreateInput) {
    return await this.authService.signUp(createAuthDto);
  }

  // activate
  @Public()
  @Post('activate')
  @UsePipes(new ZodValidationPipe(activateUserSchema))
  async activateUser(
    @Body()
    activateUserDto: {
      activation_token: string;
      activation_code: string;
      password: string;
    },
  ) {
    return await this.authService.activateUser(activateUserDto);
  }

  // auth/signin
  @Public()
  @Post('signin')
  async signIn(@Body() createAuthDto: { email: string; password: string }) {
    return await this.authService.signIn(createAuthDto);
  }

  //   auth/signout
  @UseGuards(AtGuard)
  @Post('signout/:id')
  async signOut(@Param('id') id: string) {
    return await this.authService.signOut(id);
  }

  // auth/changePassword
  @Post('change-password/:id')
  async changePassword(
    @Param('id') id: string,
    @Body() body: { oldPassword: string; newPassword: string },
  ) {
    return await this.authService.changePassword(
      id,
      body.oldPassword,
      body.newPassword,
    );
  }

  // auth/reset-email
  @Public()
  @Post('reset-email')
  async resetEmail(@Body('email') email: string) {
    return await this.authService.resetEmail(email);
  }

  // auth/reset-password
  @Public()
  @Post('reset-password/:token')
  async resetPassword(
    @Param('token') token: string,
    @Body('newPassword') newPassword: string,
  ) {
    return await this.authService.resetPassword(token, newPassword);
  }
}
