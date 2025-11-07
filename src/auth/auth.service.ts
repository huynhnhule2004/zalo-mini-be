import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(private readonly jwt: JwtService) {}

  async issueTokens(user: { _id: any; email: string; displayName: string }) {
    const payload = {
      sub: user._id.toString(),
      email: user.email,
      displayName: user.displayName,
    };

    const [access_token, refresh_token] = await Promise.all([
      this.jwt.signAsync(payload, { expiresIn: '1h' }),
      this.jwt.signAsync(payload, { expiresIn: '7d' }),
    ]);

    return { access_token, refresh_token };
  }
}
