import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from './schemas/user.schema';

type CreateUserInput = Pick<User, 'email' | 'password' | 'displayName' | 'avatarUrl'>;

@Injectable()
export class UserService {
  constructor(@InjectModel(User.name) private readonly userModel: Model<UserDocument>) {}

  async create(data: CreateUserInput) {
    const hash = await bcrypt.hash(data.password, 10);
    const doc = new this.userModel({ ...data, password: hash });
    const saved = await doc.save();
    const obj = saved.toObject() as any;
    delete obj.password;
    delete obj.refreshTokenHash;
    return obj;
  }

  async findOneByEmail(email: string, withPassword = false) {
    const q = this.userModel.findOne({ email });
    if (withPassword) q.select('+password');
    return q.exec();
  }

  async findOneById(id: string, withPassword = false) {
    const q = this.userModel.findById(id);
    if (withPassword) q.select('+password');
    return q.exec();
  }

  async setRefreshTokenHash(userId: string, refreshToken: string) {
    const hash = await bcrypt.hash(refreshToken, 10);
    await this.userModel.findByIdAndUpdate(userId, { refreshTokenHash: hash }).exec();
  }

  async removeRefreshToken(userId: string) {
    await this.userModel.findByIdAndUpdate(userId, { refreshTokenHash: null }).exec();
  }

  async validateRefreshToken(userId: string, refreshToken: string): Promise<boolean> {
    const user = await this.userModel.findById(userId).select('+refreshTokenHash').exec();
    if (!user || !user.refreshTokenHash) return false;
    return bcrypt.compare(refreshToken, user.refreshTokenHash);
  }

  async updateProfile(userId: string, data: { displayName?: string; avatarUrl?: string }) {
    const user = await this.userModel.findByIdAndUpdate(userId, { $set: data }, { new: true }).exec();
    if (!user) throw new NotFoundException('User not found');

    const obj = user.toObject() as any;
    delete obj.password;
    delete obj.refreshTokenHash;
    return obj;
  }

  async search(query: string) {
    if (!query?.trim()) return [];
    return this.userModel
      .find({
        $or: [
          { displayName: { $regex: query, $options: 'i' } },
          { email: { $regex: query, $options: 'i' } },
        ],
      })
      .limit(10)
      .select('displayName email avatarUrl')
      .exec();
  }

  async listAll(opts: { page?: number; limit?: number; excludeUserId?: string } = {}) {
    const page = Math.max(1, opts.page || 1);
    const limit = Math.min(50, Math.max(1, opts.limit || 20));
    const skip = (page - 1) * limit;

    const filter: any = {};
    if (opts.excludeUserId) {
      filter._id = { $ne: new Types.ObjectId(opts.excludeUserId) };
    }

    const [users, total] = await Promise.all([
      this.userModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('displayName email avatarUrl createdAt updatedAt')
        .exec(),
      this.userModel.countDocuments(filter),
    ]);

    return {
      users,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
