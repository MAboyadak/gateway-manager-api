import { Controller, Post, Body, Param, Put, Get, Delete } from "@nestjs/common";
import { GatewaysService } from "./gateways.service";
import { Gateway } from "./entities/gateway.entity";
import { CreateGatewayDto } from "./dto/create-gateway.dto";
import { UpdateGatewayDto } from "./dto/update-gateway.dto";
import { AttachDeviceDto } from "./dto/attach-device.dto";
import { DeleteResult } from "typeorm";

@Controller('gateways')
export class GatewaysController {
    constructor(private readonly gatewaysService: GatewaysService) {}

    @Post()
    async createGateway(@Body() createGatewayDto: CreateGatewayDto): Promise<Gateway> {
        return this.gatewaysService.createGateway(createGatewayDto);
    }

    @Get()
    async getAllGateways(): Promise<Gateway[]> {
        return this.gatewaysService.getAllGateways();
    }

    @Get(':id')
    async getGatewayById(@Param('id') id: string): Promise<Gateway> {
        return this.gatewaysService.getGatewayById(id);
    }

    @Put(':id')
    async updateGateway(
        @Param('id') id: string, 
        @Body() updateGatewayDto: UpdateGatewayDto
    ): Promise<Gateway> {
        return this.gatewaysService.updateGateway(id, updateGatewayDto);
    }

    @Delete(':id')
    async deleteGateway(@Param('id') id: string): Promise<DeleteResult> {
        return this.gatewaysService.deleteGateway(id);
    }

    @Post(':id/devices')
    async attachDevice(
        @Param('id') gatewayId: string,
        @Body() attachDeviceDto: AttachDeviceDto
    ): Promise<Gateway> {
        return this.gatewaysService.attachDevice(gatewayId, attachDeviceDto);
    }

    @Delete(':id/devices/:deviceId')
    async detachDevice(
        @Param('id') gatewayId: string,
        @Param('deviceId') deviceId: string
    ): Promise<Gateway> {
        return this.gatewaysService.detachDevice(gatewayId, deviceId);
    }
}