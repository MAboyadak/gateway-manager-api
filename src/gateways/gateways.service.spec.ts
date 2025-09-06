import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { GatewaysService } from './gateways.service';
import { Gateway } from './entities/gateway.entity';
import { Device } from '../devices/entities/device.entity';
import { GatewayLog } from './entities/gateway-log.entity';
import { CreateGatewayDto } from './dto/create-gateway.dto';
import { UpdateGatewayDto } from './dto/update-gateway.dto';
import { AttachDeviceDto } from './dto/attach-device.dto';

describe('GatewaysService', () => {
  let service: GatewaysService;
  let gatewayRepository: Repository<Gateway>;
  let deviceRepository: Repository<Device>;
  let gatewayLogRepository: Repository<GatewayLog>;

  const mockGateway: Gateway = {
    id: '550e8400-e29b-41d4-a716-446655440001',
    serial_number: 'GW001',
    name: 'Test Gateway',
    ipv4_address: '192.168.1.1',
    status: 'active',
    location: 'Test Location',
    created_at: new Date(),
    updated_at: new Date(),
    devices: []
  };

  const mockDevice: Device = {
    id: '550e8400-e29b-41d4-a716-446655440002',
    uid: '1000000000000001',
    vendor: 'TestVendor',
    status: 'offline',
    created_at: new Date(),
    updated_at: new Date(),
    last_seen_at: new Date(),
    gateway_id: null,
    device_type_id: '550e8400-e29b-41d4-a716-446655440003'
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GatewaysService,
        {
          provide: getRepositoryToken(Gateway),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
            findOne: jest.fn(),
            delete: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Device),
          useValue: {
            findOne: jest.fn(),
            save: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(GatewayLog),
          useValue: {
            save: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<GatewaysService>(GatewaysService);
    gatewayRepository = module.get<Repository<Gateway>>(getRepositoryToken(Gateway));
    deviceRepository = module.get<Repository<Device>>(getRepositoryToken(Device));
    gatewayLogRepository = module.get<Repository<GatewayLog>>(getRepositoryToken(GatewayLog));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createGateway', () => {
    const createGatewayDto: CreateGatewayDto = {
      serial_number: 'GW001',
      name: 'Test Gateway',
      ipv4_address: '192.168.1.1',
      status: 'active',
      location: 'Test Location'
    };

    it('should create a gateway successfully', async () => {
      jest.spyOn(gatewayRepository, 'findOne').mockResolvedValue(null);
      jest.spyOn(gatewayRepository, 'create').mockReturnValue(mockGateway);
      jest.spyOn(gatewayRepository, 'save').mockResolvedValue(mockGateway);
      jest.spyOn(gatewayLogRepository, 'save').mockResolvedValue({} as GatewayLog);

      const result = await service.createGateway(createGatewayDto);

      expect(result).toEqual(mockGateway);
      expect(gatewayRepository.findOne).toHaveBeenCalledTimes(2); // Check serial and IP
      expect(gatewayRepository.create).toHaveBeenCalledWith(createGatewayDto);
      expect(gatewayRepository.save).toHaveBeenCalledWith(mockGateway);
      expect(gatewayLogRepository.save).toHaveBeenCalled();
    });

    it('should throw ConflictException for duplicate serial number', async () => {
      jest.spyOn(gatewayRepository, 'findOne').mockResolvedValueOnce(mockGateway);

      await expect(service.createGateway(createGatewayDto)).rejects.toThrow(
        new ConflictException('Gateway with this serial number already exists')
      );
    });

    it('should throw ConflictException for duplicate IPv4 address', async () => {
      jest.spyOn(gatewayRepository, 'findOne')
        .mockResolvedValueOnce(null) // Serial check passes
        .mockResolvedValueOnce(mockGateway); // IP check fails

      await expect(service.createGateway(createGatewayDto)).rejects.toThrow(
        new ConflictException('Gateway with this IPv4 address already exists')
      );
    });
  });

  describe('getAllGateways', () => {
    it('should return all gateways with relations', async () => {
      const mockGateways = [mockGateway];
      jest.spyOn(gatewayRepository, 'find').mockResolvedValue(mockGateways);

      const result = await service.getAllGateways();

      expect(result).toEqual(mockGateways);
      expect(gatewayRepository.find).toHaveBeenCalledWith({
        relations: ['devices', 'devices.device_type'],
        order: { created_at: 'DESC' }
      });
    });
  });

  describe('getGatewayById', () => {
    it('should return gateway by id', async () => {
      jest.spyOn(gatewayRepository, 'findOne').mockResolvedValue(mockGateway);

      const result = await service.getGatewayById(mockGateway.id);

      expect(result).toEqual(mockGateway);
      expect(gatewayRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockGateway.id },
        relations: ['devices', 'devices.device_type']
      });
    });

    it('should throw NotFoundException for non-existent gateway', async () => {
      jest.spyOn(gatewayRepository, 'findOne').mockResolvedValue(null);

      await expect(service.getGatewayById('non-existent-id')).rejects.toThrow(
        new NotFoundException('Gateway not found')
      );
    });
  });

  describe('updateGateway', () => {
    const updateGatewayDto: UpdateGatewayDto = {
      name: 'Updated Gateway Name',
      status: 'inactive'
    };

    it('should update gateway successfully', async () => {
      jest.spyOn(service, 'getGatewayById').mockResolvedValue(mockGateway);
      jest.spyOn(gatewayRepository, 'findOne').mockResolvedValue(null);
      jest.spyOn(gatewayRepository, 'save').mockResolvedValue({ ...mockGateway, ...updateGatewayDto });
      jest.spyOn(gatewayLogRepository, 'save').mockResolvedValue({} as GatewayLog);

      const result = await service.updateGateway(mockGateway.id, updateGatewayDto);

      expect(result).toEqual({ ...mockGateway, ...updateGatewayDto });
      expect(gatewayRepository.save).toHaveBeenCalled();
      expect(gatewayLogRepository.save).toHaveBeenCalled();
    });

    it('should throw ConflictException for duplicate IPv4 address', async () => {
      const updateWithIP: UpdateGatewayDto = {
        ipv4_address: '192.168.1.2'
      };

      jest.spyOn(service, 'getGatewayById').mockResolvedValue(mockGateway);
      jest.spyOn(gatewayRepository, 'findOne').mockResolvedValue(mockGateway);

      await expect(service.updateGateway(mockGateway.id, updateWithIP)).rejects.toThrow(
        new ConflictException('Gateway with this IPv4 address already exists')
      );
    });
  });

  describe('deleteGateway', () => {
    it('should delete gateway successfully when no devices attached', async () => {
      const gatewayWithoutDevices = { ...mockGateway, devices: [] };
      jest.spyOn(service, 'getGatewayById').mockResolvedValue(gatewayWithoutDevices);
      jest.spyOn(gatewayRepository, 'delete').mockResolvedValue({ affected: 1, raw: [] });
      jest.spyOn(gatewayLogRepository, 'save').mockResolvedValue({} as GatewayLog);

      const result = await service.deleteGateway(mockGateway.id);

      expect(result.affected).toBe(1);
      expect(gatewayRepository.delete).toHaveBeenCalledWith(mockGateway.id);
      expect(gatewayLogRepository.save).toHaveBeenCalled();
    });

    it('should throw BadRequestException when gateway has attached devices', async () => {
      const gatewayWithDevices = { ...mockGateway, devices: [mockDevice] };
      jest.spyOn(service, 'getGatewayById').mockResolvedValue(gatewayWithDevices);

      await expect(service.deleteGateway(mockGateway.id)).rejects.toThrow(
        new BadRequestException('Cannot delete gateway with attached devices. Please detach all devices first.')
      );
    });

    it('should throw NotFoundException when gateway not found during deletion', async () => {
      const gatewayWithoutDevices = { ...mockGateway, devices: [] };
      jest.spyOn(service, 'getGatewayById').mockResolvedValue(gatewayWithoutDevices);
      jest.spyOn(gatewayRepository, 'delete').mockResolvedValue({ affected: 0, raw: [] });

      await expect(service.deleteGateway(mockGateway.id)).rejects.toThrow(
        new NotFoundException('Gateway not found')
      );
    });
  });

  describe('attachDevice', () => {
    const attachDeviceDto: AttachDeviceDto = {
      device_id: mockDevice.id
    };

    it('should attach device to gateway successfully', async () => {
      const gatewayWithoutDevices = { ...mockGateway, devices: [] };
      jest.spyOn(service, 'getGatewayById').mockResolvedValue(gatewayWithoutDevices);
      jest.spyOn(deviceRepository, 'findOne').mockResolvedValue(mockDevice);
      jest.spyOn(deviceRepository, 'save').mockResolvedValue(mockDevice);
      jest.spyOn(gatewayLogRepository, 'save').mockResolvedValue({} as GatewayLog);
      jest.spyOn(service, 'getGatewayById').mockResolvedValueOnce(gatewayWithoutDevices).mockResolvedValueOnce(mockGateway);

      const result = await service.attachDevice(mockGateway.id, attachDeviceDto);

      expect(result).toEqual(mockGateway);
      expect(deviceRepository.save).toHaveBeenCalledWith({ ...mockDevice, gateway_id: mockGateway.id });
      expect(gatewayLogRepository.save).toHaveBeenCalled();
    });

    it('should throw BadRequestException when gateway has 10 devices', async () => {
      const devices = Array(10).fill(mockDevice);
      const gatewayWithMaxDevices = { ...mockGateway, devices };
      jest.spyOn(service, 'getGatewayById').mockResolvedValue(gatewayWithMaxDevices);

      await expect(service.attachDevice(mockGateway.id, attachDeviceDto)).rejects.toThrow(
        new BadRequestException('Gateway cannot have more than 10 devices')
      );
    });

    it('should throw NotFoundException for non-existent device', async () => {
      const gatewayWithoutDevices = { ...mockGateway, devices: [] };
      jest.spyOn(service, 'getGatewayById').mockResolvedValue(gatewayWithoutDevices);
      jest.spyOn(deviceRepository, 'findOne').mockResolvedValue(null);

      await expect(service.attachDevice(mockGateway.id, attachDeviceDto)).rejects.toThrow(
        new NotFoundException('Device not found')
      );
    });

    it('should throw BadRequestException for device already attached to another gateway', async () => {
      const gatewayWithoutDevices = { ...mockGateway, devices: [] };
      const deviceAttachedToOtherGateway = { ...mockDevice, gateway_id: 'other-gateway-id' };
      
      jest.spyOn(service, 'getGatewayById').mockResolvedValue(gatewayWithoutDevices);
      jest.spyOn(deviceRepository, 'findOne').mockResolvedValue(deviceAttachedToOtherGateway);

      await expect(service.attachDevice(mockGateway.id, attachDeviceDto)).rejects.toThrow(
        new BadRequestException('Device is already attached to another gateway')
      );
    });
  });

  describe('detachDevice', () => {
    it('should detach device from gateway successfully', async () => {
      const deviceAttachedToGateway = { ...mockDevice, gateway_id: mockGateway.id };
      jest.spyOn(deviceRepository, 'findOne').mockResolvedValue(deviceAttachedToGateway);
      jest.spyOn(deviceRepository, 'save').mockResolvedValue(deviceAttachedToGateway);
      jest.spyOn(gatewayLogRepository, 'save').mockResolvedValue({} as GatewayLog);
      jest.spyOn(service, 'getGatewayById').mockResolvedValue(mockGateway);

      const result = await service.detachDevice(mockGateway.id, mockDevice.id);

      expect(result).toEqual(mockGateway);
      expect(deviceRepository.save).toHaveBeenCalledWith({ ...deviceAttachedToGateway, gateway_id: null });
      expect(gatewayLogRepository.save).toHaveBeenCalled();
    });

    it('should throw NotFoundException for non-existent device or device not attached to gateway', async () => {
      jest.spyOn(deviceRepository, 'findOne').mockResolvedValue(null);

      await expect(service.detachDevice(mockGateway.id, mockDevice.id)).rejects.toThrow(
        new NotFoundException('Device not found or not attached to this gateway')
      );
    });
  });

  describe('logGatewayAction', () => {
    it('should log gateway action successfully', async () => {
      const mockLog = new GatewayLog();
      jest.spyOn(gatewayLogRepository, 'save').mockResolvedValue({} as GatewayLog);

      await service.logGatewayAction(mockGateway.id, 'test_action', { test: 'data' });

      expect(gatewayLogRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          gateway_id: mockGateway.id,
          action: 'test_action',
          details: { test: 'data' }
        })
      );
    });
  });
});
