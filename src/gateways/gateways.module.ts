import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Gateway } from "./entities/gateway.entity";
import { GatewayLog } from "./entities/gateway-log.entity";
import { Device } from "../devices/entities/device.entity";
import { GatewaysController } from "./gateways.controller";
import { GatewaysService } from "./gateways.service";

@Module({
    imports: [TypeOrmModule.forFeature([Gateway, GatewayLog, Device])],
    controllers: [GatewaysController],
    providers: [GatewaysService],
})
export class GatewaysModule {}