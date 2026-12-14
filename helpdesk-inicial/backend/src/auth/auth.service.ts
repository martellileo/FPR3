import { Injectable, OnModuleInit, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { compare, hash } from 'bcryptjs';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly jwt: JwtService,
  ) {}

  // Cria os usuários de teste na primeira execução
  async onModuleInit() {
    if (await this.users.count()) return;
    const senha = await hash('123456', 10);
    await this.users.save([
      { nome: 'Administrador', email: 'admin@helpdesk.com', senha, perfil: 'ADMIN' },
      { nome: 'Usuário Comum', email: 'usuario@helpdesk.com', senha, perfil: 'USUARIO' },
    ]);
  }

  async login(email: string, senha: string) {
    const user = await this.users.findOneBy({ email });
    if (!user || !(await compare(senha, user.senha))) {
      throw new UnauthorizedException('E-mail ou senha inválidos');
    }
    const payload = { sub: user.id, nome: user.nome, email: user.email, perfil: user.perfil };
    return { access_token: await this.jwt.signAsync(payload) };
  }
}
