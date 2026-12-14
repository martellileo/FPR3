import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthModule } from "./auth/auth.module";
import { ChamadosModule } from "./chamados/chamados.module";
import { ChamadogModule } from './chamadog/chamadog.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: "mysql",
      host: "localhost",
      port: 3306,
      username: "root",
      password: "ifsp",
      database: "helpdesk",
      autoLoadEntities: true,
      synchronize: true,
    }),
    AuthModule,
    ChamadosModule,
    ChamadogModule,
  ],
})
export class AppModule {}
