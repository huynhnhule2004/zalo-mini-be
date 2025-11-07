import { Body, Controller, Get, HttpCode, Post, Request, UnauthorizedException, UseGuards } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UserService } from '../user/user.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly users: UserService,
    private readonly authService: AuthService,
  ) {}

  @Post('register')
  async register(@Body() body: RegisterDto) {
    const user = await this.users.create(body);
    const tokens = await this.authService.issueTokens(user as any);
    await this.users.setRefreshTokenHash((user as any)._id.toString(), tokens.refresh_token);
    return { user, ...tokens };
  }

  @HttpCode(200)
  @Post('login')
  async login(@Body() body: LoginDto) {
    const user = await this.users.findOneByEmail(body.email, true);
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const isMatch = await bcrypt.compare(body.password, (user as any).password);
    if (!isMatch) throw new UnauthorizedException('Invalid credentials');

    const tokens = await this.authService.issueTokens(user);
    await this.users.setRefreshTokenHash(user._id.toString(), tokens.refresh_token);

    return tokens;
  }

  @HttpCode(200)
  @Post('refresh')
  async refresh(@Body() body: RefreshTokenDto) {
    try {
      const payload = await this.authService['jwt'].verifyAsync(body.refresh_token);
      const isValid = await this.users.validateRefreshToken(payload.sub, body.refresh_token);
      
      if (!isValid) throw new UnauthorizedException('Invalid refresh token');

      const user = await this.users.findOneById(payload.sub);
      if (!user) throw new UnauthorizedException('User not found');

      const tokens = await this.authService.issueTokens(user);
      await this.users.setRefreshTokenHash(payload.sub, tokens.refresh_token);

      return tokens;
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  @UseGuards(JwtAuthGuard)
  @HttpCode(200)
  @Post('logout')
  async logout(@Request() req: any) {
    await this.users.removeRefreshToken(req.user.sub);
    return { message: 'Logged out successfully' };
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  async getProfile(@Request() req: any) {
    const user = await this.users.findOneById(req.user.sub);
    if (!user) throw new UnauthorizedException('User not found');
    return { user };
  }
}
