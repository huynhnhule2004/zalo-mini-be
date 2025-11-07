import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UserService } from '../user/user.service';
import * as bcrypt from 'bcrypt';

jest.mock('bcrypt');

describe('AuthController', () => {
  let controller: AuthController;
  let userService: jest.Mocked<UserService>;
  let authService: jest.Mocked<AuthService>;

  const mockUser = {
    _id: '507f1f77bcf86cd799439011',
    email: 'test@example.com',
    displayName: 'Test User',
    avatarUrl: 'https://example.com/avatar.jpg',
  };

  const mockTokens = {
    access_token: 'mock_access_token',
    refresh_token: 'mock_refresh_token',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: UserService,
          useValue: {
            create: jest.fn(),
            findOneByEmail: jest.fn(),
            findOneById: jest.fn(),
            setRefreshTokenHash: jest.fn(),
            removeRefreshToken: jest.fn(),
          },
        },
        {
          provide: AuthService,
          useValue: {
            issueTokens: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    userService = module.get(UserService);
    authService = module.get(AuthService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('register', () => {
    it('should create a new user and return tokens', async () => {
      const registerDto = {
        email: 'test@example.com',
        password: 'password123',
        displayName: 'Test User',
      };

      userService.create.mockResolvedValue(mockUser as any);
      authService.issueTokens.mockResolvedValue(mockTokens);
      userService.setRefreshTokenHash.mockResolvedValue(undefined);

      const result = await controller.register(registerDto);

      expect(userService.create).toHaveBeenCalledWith(registerDto);
      expect(authService.issueTokens).toHaveBeenCalledWith(mockUser);
      expect(userService.setRefreshTokenHash).toHaveBeenCalledWith(
        mockUser._id.toString(),
        mockTokens.refresh_token,
      );
      expect(result).toEqual({
        user: mockUser,
        ...mockTokens,
      });
    });
  });

  describe('login', () => {
    it('should login user and return tokens', async () => {
      const loginDto = {
        email: 'test@example.com',
        password: 'password123',
      };

      const userWithPassword = { ...mockUser, password: 'hashed_password' };
      userService.findOneByEmail.mockResolvedValue(userWithPassword as any);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      authService.issueTokens.mockResolvedValue(mockTokens);
      userService.setRefreshTokenHash.mockResolvedValue(undefined);

      const result = await controller.login(loginDto);

      expect(userService.findOneByEmail).toHaveBeenCalledWith(loginDto.email, true);
      expect(bcrypt.compare).toHaveBeenCalledWith(loginDto.password, 'hashed_password');
      expect(authService.issueTokens).toHaveBeenCalledWith(userWithPassword);
      expect(result).toEqual(mockTokens);
    });

    it('should throw UnauthorizedException if user not found', async () => {
      const loginDto = {
        email: 'notfound@example.com',
        password: 'password123',
      };

      userService.findOneByEmail.mockResolvedValue(null);

      await expect(controller.login(loginDto)).rejects.toThrow(UnauthorizedException);
      expect(userService.findOneByEmail).toHaveBeenCalledWith(loginDto.email, true);
    });

    it('should throw UnauthorizedException if password is incorrect', async () => {
      const loginDto = {
        email: 'test@example.com',
        password: 'wrongpassword',
      };

      const userWithPassword = { ...mockUser, password: 'hashed_password' };
      userService.findOneByEmail.mockResolvedValue(userWithPassword as any);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(controller.login(loginDto)).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('getProfile', () => {
    it('should return user profile', async () => {
      const req = { user: { sub: mockUser._id } };
      userService.findOneById.mockResolvedValue(mockUser as any);

      const result = await controller.getProfile(req);

      expect(userService.findOneById).toHaveBeenCalledWith(mockUser._id);
      expect(result).toEqual({ user: mockUser });
    });

    it('should throw UnauthorizedException if user not found', async () => {
      const req = { user: { sub: 'nonexistent_id' } };
      userService.findOneById.mockResolvedValue(null);

      await expect(controller.getProfile(req)).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('logout', () => {
    it('should remove refresh token and return success message', async () => {
      const req = { user: { sub: mockUser._id } };
      userService.removeRefreshToken.mockResolvedValue(undefined);

      const result = await controller.logout(req);

      expect(userService.removeRefreshToken).toHaveBeenCalledWith(mockUser._id);
      expect(result).toEqual({ message: 'Logged out successfully' });
    });
  });
});
