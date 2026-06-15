import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import * as Bcrypt from 'bcryptjs';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import {
  BillingCycle,
  Plan,
  Prisma,
  SubscriptionStatus,
} from '../generated/client';
import { DbService } from '../db/db.service';
import { MailService } from '../mail/mail.service';
import { Role } from '../../@types/user';
import { SubscriptionService } from '../subscription/subscription.service';

interface decodedToken {
  id: string;
  email: string;
}

export interface IActivationToken {
  activationCode: string;
  token: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly dbService: DbService,
    private jwtService: JwtService,
    private mailService: MailService,
    private subscriptionService: SubscriptionService,
    private readonly configService: ConfigService,
  ) {}

  // token for reset email
  private async createResetToken(id: string, email: string) {
    const payload = { id, email };
    const options: JwtSignOptions = {
      secret: this.configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
      expiresIn: this.configService.getOrThrow<'4h'>(
        'JWT_ACCESS_EXPIRATION_TIME',
      ),
    };

    const token = await this.jwtService.signAsync(
      payload as Record<string, any>,
      options,
    );
    return { resetToken: token };
  }

  // verify token
  private async verifyToken(token: string) {
    try {
      // verify the token
      const resetToken: decodedToken = await this.jwtService.verifyAsync(
        token,
        {
          secret: this.configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
        },
      );

      // return the decoded token
      return resetToken;
    } catch (error) {
      console.log('An error occured', error);
      throw new UnauthorizedException('Invalid or expired token');
    }
  }

  // create tokens
  private async createTokens(id: string, email: string) {
    const accessOptions: JwtSignOptions = {
      secret: this.configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
      expiresIn: this.configService.getOrThrow<'4h'>(
        'JWT_ACCESS_EXPIRATION_TIME',
      ),
    };
    const refreshOptions: JwtSignOptions = {
      secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
      expiresIn: this.configService.getOrThrow<'4h'>(
        'JWT_REFRESH_EXPIRATION_TIME',
      ),
    };
    const [at, rt] = await Promise.all([
      // Generate access token
      this.jwtService.signAsync({ sub: id, email }, accessOptions),

      // generate refresh token
      this.jwtService.signAsync({ sub: id, email }, refreshOptions),
    ]);

    // return the tokens
    return {
      access_token: at,
      refresh_token: rt,
    };
  }

  private async hashPassword(password: string): Promise<string> {
    const salt = await Bcrypt.genSalt(10);
    return await Bcrypt.hash(password, salt);
  }

  // create 6 digit verification code
  private createVerificationCode(
    email: string,
    role: string,
  ): IActivationToken {
    const activationCode = Math.floor(
      Math.random() * 900000 + 100000,
    ).toString(); // 6-digit code
    const token = this.jwtService.sign(
      { email, role, activationCode },
      {
        secret: this.configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
        expiresIn: '5m',
      },
    );
    return { activationCode, token };
  }

  // signup
  async signUp(createAuthDto: Prisma.AuthCreateInput) {
    // check if user already exists
    const existingUser = await this.dbService.auth.findUnique({
      where: { email: createAuthDto.email },
    });

    if (existingUser) {
      throw new ConflictException('User already exists');
    }

    const { token: activationToken, activationCode } =
      this.createVerificationCode(
        createAuthDto.email,
        createAuthDto.role || 'USER',
      );

    // send otp to email
    await this.mailService.sendEmail({
      recipients: createAuthDto.email,
      subject: 'Profyl Account Activation',
      template: 'activation-email',
      context: {
        activationCode,
        email: createAuthDto.email,
      },
    });

    return {
      activationToken,
      message: `Activation code sent to ${createAuthDto.email}`,
    };
  }

  // activate user
  async activateUser(activateUserDto: {
    activation_token: string;
    activation_code: string;
    password: string;
  }) {
    try {
      // verify the token
      const decoded = this.jwtService.verify<{
        email: string;
        role: string;
        activationCode: string;
      }>(activateUserDto.activation_token, {
        secret: this.configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
      });

      if (activateUserDto.activation_code !== decoded.activationCode) {
        throw new UnauthorizedException('Invalid activation code');
      }

      // hash password
      const hashedPassword = await this.hashPassword(activateUserDto.password);

      // create user
      const user = await this.dbService.auth.create({
        data: {
          email: decoded.email,
          password: hashedPassword,
          role: (decoded.role || 'USER') as Role,
          is_email_verified: true,
        },
      });

      if (user) {
        // create subscription
        await this.subscriptionService.createSubscription({
          user: { connect: { id: user.id } },
          plan: Plan.FREE,
          status: SubscriptionStatus.ACTIVE,
          billing_cycle: BillingCycle.MONTHLY,
        });
      }

      return {
        user,
        message: 'User created successfully',
      };
    } catch (error) {
      console.error('Activation error:', error);
      throw new UnauthorizedException('Invalid or expired activation token');
    }
  }

  // sign in users
  async signIn(createAuthDto: { email: string; password: string }) {
    // Find user by email
    const user = await this.dbService.auth.findUnique({
      where: { email: createAuthDto.email },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // compare passwords
    const isPasswordValid = await Bcrypt.compare(
      createAuthDto.password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // create tokens
    const { access_token, refresh_token } = await this.createTokens(
      user.id,
      user.email,
    );

    const res = {
      tokens: {
        access_token,
        refresh_token,
      },
      user: {
        email: user.email,
        userId: user.id,
        role: user.role,
      },
    };

    // return tokens
    return res;
  }

  // sign out users
  async signOut(id: string) {
    // Check if user exists
    const user = await this.dbService.auth.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return { message: 'User signed out successfully' };
  }

  // refresh tokens
  async refreshTokens(id: string, refreshToken: string) {
    // find user by id
    const user = await this.dbService.auth.findUnique({
      where: { id },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const decoded = await this.jwtService.verifyAsync<{ sub: string }>(
      refreshToken,
      {
        secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
      },
    );

    if (decoded.sub !== id) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // generate new access token
    const { access_token, refresh_token } = await this.createTokens(
      user.id,
      user.email,
    );

    return { access_token, refresh_token };
  }

  // validate user
  // async validateJwtUser(id: string) {
  //   const user = await this.dbService.auth.findUnique({
  //     where: { id },
  //   });
  //   if (!user) {
  //     throw new UnauthorizedException('User not found');
  //   }

  //   return { id: user.id, role: user.role };
  // }
  async validateJwtUser(id: string) {
    const user = await this.dbService.auth.findUnique({
      where: { id },
    });

    if (!user) {
      throw new UnauthorizedException();
    }

    return user;
  }

  // change password
  async changePassword(id: string, oldPassword: string, newPassword: string) {
    const user = await this.dbService.auth.findUnique({
      where: { id },
    });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // validate the old password
    const isValid = await Bcrypt.compare(oldPassword, user.password);
    if (!isValid) {
      throw new UnauthorizedException('Incorrect password');
    }

    // hash and save new password
    const hashedPassword = await this.hashPassword(newPassword);
    await this.dbService.auth.update({
      where: { id },
      data: { password: hashedPassword },
    });

    return { message: 'Password changed successfully' };
  }

  // reset email
  async resetEmail(email: string) {
    // find user by email
    const user = await this.dbService.auth.findUnique({
      where: { email },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // create token with user id and email
    const { resetToken } = await this.createResetToken(user.id, user.email);

    return {
      resetToken,
      message: 'Reset email sent successfully',
    };
  }

  // reset password
  async resetPassword(token: string, newPassword: string) {
    // verify the token
    const res = await this.verifyToken(token);
    const user = await this.dbService.auth.findUnique({
      where: { id: res.id },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // hash the new password
    const hashedPassword = await this.hashPassword(newPassword);

    // update password
    await this.dbService.auth.update({
      where: { id: res.id },
      data: { password: hashedPassword },
    });

    return {
      message: `Password reset successful for ${user.email}`,
    };
  }
}
