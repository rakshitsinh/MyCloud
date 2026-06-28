import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/database';
import { env } from '../config/env';
import { AppError } from '../middleware/error.middleware';
import { formatBytes } from '../utils/format';
import type { RegisterInput, LoginInput } from '../validators/auth.validator';
import type { UserDTO } from '../types';

const SALT_ROUNDS = 12;

export class AuthService {
  /**
   * Register a new user account.
   */
  async register(input: RegisterInput): Promise<{ user: UserDTO; token: string }> {
    // Check for existing email / username
    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ email: input.email }, { username: input.username }],
      },
    });

    if (existing) {
      if (existing.email === input.email) {
        throw new AppError('An account with this email already exists', 409);
      }
      throw new AppError('Username is already taken', 409);
    }

    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);

    const user = await prisma.user.create({
      data: {
        username: input.username,
        email: input.email,
        passwordHash,
        storageQuota: env.DEFAULT_STORAGE_QUOTA_BYTES,
      },
    });

    const token = this.generateToken(user.id, user.email, user.username);

    return {
      user: this.toDTO(user),
      token,
    };
  }

  /**
   * Authenticate an existing user and return a JWT.
   */
  async login(input: LoginInput): Promise<{ user: UserDTO; token: string }> {
    const user = await prisma.user.findUnique({
      where: { email: input.email },
    });

    if (!user) {
      // Generic message to prevent email enumeration
      throw new AppError('Invalid email or password', 401);
    }

    const passwordValid = await bcrypt.compare(input.password, user.passwordHash);

    if (!passwordValid) {
      throw new AppError('Invalid email or password', 401);
    }

    const token = this.generateToken(user.id, user.email, user.username);

    return {
      user: this.toDTO(user),
      token,
    };
  }

  /**
   * Fetch a user profile by ID.
   */
  async getProfile(userId: string): Promise<UserDTO> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    return this.toDTO(user);
  }

  /**
   * Update username or email.
   */
  async updateProfile(
    userId: string,
    data: { username?: string; email?: string }
  ): Promise<UserDTO> {
    // Check uniqueness if changing
    if (data.username || data.email) {
      const conflict = await prisma.user.findFirst({
        where: {
          AND: [
            { id: { not: userId } },
            {
              OR: [
                ...(data.email ? [{ email: data.email }] : []),
                ...(data.username ? [{ username: data.username }] : []),
              ],
            },
          ],
        },
      });

      if (conflict) {
        throw new AppError('Email or username already in use', 409);
      }
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(data.username && { username: data.username }),
        ...(data.email && { email: data.email }),
      },
    });

    return this.toDTO(updated);
  }

  // ─── Private ──────────────────────────────────────────────────────────────

  private generateToken(userId: string, email: string, username: string): string {
    return jwt.sign(
      { userId, email, username },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] }
    );
  }

  private toDTO(user: {
    id: string;
    username: string;
    email: string;
    storageQuota: bigint;
    storageUsed: bigint;
    createdAt: Date;
  }): UserDTO {
    const remaining = user.storageQuota > user.storageUsed ? user.storageQuota - user.storageUsed : 0n;
    const percent =
      user.storageQuota > 0n
        ? Math.min(Math.round((Number(user.storageUsed) / Number(user.storageQuota)) * 100), 100)
        : 0;
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      storageQuota: Number(user.storageQuota),
      storageQuotaFormatted: formatBytes(user.storageQuota),
      storageUsed: Number(user.storageUsed),
      storageUsedFormatted: formatBytes(user.storageUsed),
      storageRemaining: Number(remaining),
      storageRemainingFormatted: formatBytes(remaining),
      storagePercent: percent,
      createdAt: user.createdAt.toISOString(),
    };
  }
}

export const authService = new AuthService();
