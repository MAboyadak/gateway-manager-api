import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GatewaysModule } from './gateways/gateways.module';
import { DevicesModule } from './devices/devices.module';
import { SeedService } from './database/seeds/seed.service';
import { DeviceType } from './devices/entities/device-type.entity';
import { Gateway } from './gateways/entities/gateway.entity';
import { Device } from './devices/entities/device.entity';
import { GatewayLog } from './gateways/entities/gateway-log.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DATABASE_HOST,
      port: parseInt(process.env.DATABASE_PORT ?? '5432'),
      username: process.env.DATABASE_USERNAME,
      password: process.env.DATABASE_PASSWORD,
      database: process.env.DATABASE_NAME,
      entities: [__dirname + '/**/entities/*.entity{.ts,.js}'],
      migrations: [__dirname + '/database/migrations/*{.ts,.js}'],
      synchronize: false,
      migrationsRun: false,
      logging: process.env.NODE_ENV === 'development',
    }),
    TypeOrmModule.forFeature([DeviceType, Gateway, Device, GatewayLog]),
    GatewaysModule,
    DevicesModule,
  ],
  controllers: [],
  providers: [SeedService],
})
export class AppModule {} 
