import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

export interface JwtPayload {
  sub: number;
  email: string;
  nama: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase();
    const sudahAda = await this.prisma.user.findUnique({ where: { email } });
    if (sudahAda) {
      throw new ConflictException('Email sudah terdaftar');
    }

    const user = await this.prisma.user.create({
      data: {
        nama: dto.nama,
        email,
        passwordHash: await bcrypt.hash(dto.password, 10),
      },
    });
    return this.buatToken(user);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Email atau kata sandi salah');
    }
    return this.buatToken(user);
  }

  private async buatToken(user: { id: number; email: string; nama: string }) {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      nama: user.nama,
    };
    return {
      accessToken: await this.jwt.signAsync(payload),
      user: { id: user.id, nama: user.nama, email: user.email },
    };
  }
}
