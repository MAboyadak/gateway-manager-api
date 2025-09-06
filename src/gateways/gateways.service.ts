import { Injectable, NotFoundException, BadRequestException, ConflictException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DeleteResult, Repository } from "typeorm";
import { Gateway } from "./entities/gateway.entity";
import { GatewayLog } from "./entities/gateway-log.entity";
import { Device } from "../devices/entities/device.entity";
import { CreateGatewayDto } from "./dto/create-gateway.dto";
import { UpdateGatewayDto } from "./dto/update-gateway.dto";
import { AttachDeviceDto } from "./dto/attach-device.dto";

@Injectable()
export class GatewaysService {
    constructor(
        @InjectRepository(Gateway)
        private readonly gatewayRepository: Repository<Gateway>,
        @InjectRepository(GatewayLog)
        private readonly gatewayLogRepository: Repository<GatewayLog>,
        @InjectRepository(Device)
        private readonly deviceRepository: Repository<Device>,
    ) {}

    async createGateway(createGatewayDto: CreateGatewayDto): Promise<Gateway> {
        // Check if serial number already exists
        const existingGatewayBySerial = await this.gatewayRepository.findOne({
            where: { serial_number: createGatewayDto.serial_number }
        });
        if (existingGatewayBySerial) {
            throw new ConflictException('Gateway with this serial number already exists');
        }

        // Check if IPv4 address already exists
        const existingGatewayByIP = await this.gatewayRepository.findOne({
            where: { ipv4_address: createGatewayDto.ipv4_address }
        });
        if (existingGatewayByIP) {
            throw new ConflictException('Gateway with this IPv4 address already exists');
        }

        const gateway = this.gatewayRepository.create(createGatewayDto);
        const savedGateway = await this.gatewayRepository.save(gateway);

        // Log the creation
        await this.logGatewayAction(savedGateway.id, 'create', savedGateway);

        return savedGateway;
    }

    async getAllGateways(): Promise<Gateway[]> {
        return this.gatewayRepository.find({
            relations: ['devices', 'devices.device_type'],
            order: { created_at: 'DESC' }
        });
    }

    async getGatewayById(id: string): Promise<Gateway> {
        const gateway = await this.gatewayRepository.findOne({ 
            where: { id }, 
            relations: ['devices', 'devices.device_type'] 
        });
        if (!gateway) {
            throw new NotFoundException('Gateway not found');
        }
        return gateway;
    }

    async updateGateway(id: string, updateGatewayDto: UpdateGatewayDto): Promise<Gateway> {
        const gateway = await this.getGatewayById(id);

        // Check if IPv4 address is being updated and if it already exists
        if (updateGatewayDto.ipv4_address && updateGatewayDto.ipv4_address !== gateway.ipv4_address) {
            const existingGatewayByIP = await this.gatewayRepository.findOne({
                where: { ipv4_address: updateGatewayDto.ipv4_address }
            });
            if (existingGatewayByIP) {
                throw new ConflictException('Gateway with this IPv4 address already exists');
            }
        }

        // Update gateway properties
        Object.assign(gateway, updateGatewayDto);
        const updatedGateway = await this.gatewayRepository.save(gateway);

        // Log the update
        await this.logGatewayAction(id, 'update', updatedGateway);

        return updatedGateway;
    }

    async deleteGateway(id: string): Promise<DeleteResult> {
        const gateway = await this.getGatewayById(id);
        
        // Check if gateway has devices attached
        if (gateway.devices && gateway.devices.length > 0) {
            throw new BadRequestException('Cannot delete gateway with attached devices. Please detach all devices first.');
        }

        const result = await this.gatewayRepository.delete(id);
        if (result.affected === 0) {
            throw new NotFoundException('Gateway not found');
        }

        // Log the deletion
        await this.logGatewayAction(id, 'delete', gateway);

        return result;
    }

    async attachDevice(gatewayId: string, attachDeviceDto: AttachDeviceDto): Promise<Gateway> {
        const gateway = await this.getGatewayById(gatewayId);
        
        // Check if gateway already has 10 devices
        if (gateway.devices && gateway.devices.length >= 10) {
            throw new BadRequestException('Gateway cannot have more than 10 devices');
        }

        // Check if device exists
        const device = await this.deviceRepository.findOne({
            where: { id: attachDeviceDto.device_id }
        });
        if (!device) {
            throw new NotFoundException('Device not found');
        }

        // Check if device is already attached to another gateway
        if (device.gateway_id && device.gateway_id !== gatewayId) {
            throw new BadRequestException('Device is already attached to another gateway');
        }

        // Attach device to gateway
        device.gateway_id = gatewayId;
        await this.deviceRepository.save(device);

        // Log the action
        await this.logGatewayAction(gatewayId, 'update', {
            action: 'attach_device',
            device_id: attachDeviceDto.device_id
        });

        return this.getGatewayById(gatewayId);
    }

    async detachDevice(gatewayId: string, deviceId: string): Promise<Gateway> {        
        // Check if device exists and is attached to this gateway
        const device = await this.deviceRepository.findOne({
            where: { id: deviceId, gateway_id: gatewayId }
        });
        if (!device) {
            throw new NotFoundException('Device not found or not attached to this gateway');
        }

        // Detach device from gateway
        device.gateway_id = null;
        await this.deviceRepository.save(device);

        // Log the action
        await this.logGatewayAction(gatewayId, 'update', {
            action: 'detach_device',
            device_id: deviceId
        });

        return this.getGatewayById(gatewayId);
    }

    async logGatewayAction(gatewayId: string, action: string, details: any): Promise<void> {
        const gatewayLog = new GatewayLog();
        gatewayLog.gateway_id = gatewayId;
        gatewayLog.action = action;
        gatewayLog.details = details;
        await this.gatewayLogRepository.save(gatewayLog);
    }
}