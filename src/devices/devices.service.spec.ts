import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { DevicesService } from './devices.service';
import { Device } from './entities/device.entity';
import { DeviceType } from './entities/device-type.entity';

describe('DevicesService', () => {
  let service: DevicesService;
  let deviceRepository: Repository<Device>;
  let deviceTypeRepository: Repository<DeviceType>;

  const mockDevice: Device = {
    id: 'device-1',
    uid: '1001',
    vendor: 'Sensirion',
    status: 'online',
    created_at: new Date('2024-01-15T10:30:00.000Z'),
    updated_at: new Date('2024-01-15T10:30:00.000Z'),
    last_seen_at: new Date('2024-01-15T10:30:00.000Z'),
    gateway_id: null,
    device_type_id: 'type-1',
    gateway: undefined,
    device_type: {
      id: 'type-1',
      name: 'Temperature Sensor',
      description: 'Measures ambient temperature',
      devices: [],
    },
  };

  const mockAttachedDevice: Device = {
    id: 'device-2',
    uid: '1002',
    vendor: 'Philips',
    status: 'online',
    created_at: new Date('2024-01-15T10:30:00.000Z'),
    updated_at: new Date('2024-01-15T10:30:00.000Z'),
    last_seen_at: new Date('2024-01-15T10:30:00.000Z'),
    gateway_id: 'gateway-1',
    device_type_id: 'type-2',
    gateway: undefined,
    device_type: {
      id: 'type-2',
      name: 'Smart Bulb',
      description: 'LED bulb with dimming control',
      devices: [],
    },
  };


  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DevicesService,
        {
          provide: getRepositoryToken(Device),
          useValue: {
            find: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(DeviceType),
          useValue: {
            find: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<DevicesService>(DevicesService);
    deviceRepository = module.get<Repository<Device>>(getRepositoryToken(Device));
    deviceTypeRepository = module.get<Repository<DeviceType>>(getRepositoryToken(DeviceType));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getAllDevices', () => {
    it('should return all devices with device_type relation', async () => {
      const mockDevices = [mockDevice, mockAttachedDevice];
      jest.spyOn(deviceRepository, 'find').mockResolvedValue(mockDevices);

      const result = await service.getAllDevices();

      expect(deviceRepository.find).toHaveBeenCalledWith({
        relations: ['device_type'],
        order: {
          created_at: 'DESC',
        },
      });
      expect(result).toEqual(mockDevices);
    });

    it('should handle empty result', async () => {
      jest.spyOn(deviceRepository, 'find').mockResolvedValue([]);

      const result = await service.getAllDevices();

      expect(result).toEqual([]);
    });

    it('should handle database errors', async () => {
      const error = new Error('Database connection failed');
      jest.spyOn(deviceRepository, 'find').mockRejectedValue(error);

      await expect(service.getAllDevices()).rejects.toThrow('Database connection failed');
    });
  });

  describe('getAvailableDevices', () => {
    it('should return only devices without gateway_id', async () => {
      const mockAvailableDevices = [mockDevice];
      jest.spyOn(deviceRepository, 'find').mockResolvedValue(mockAvailableDevices);

      const result = await service.getAvailableDevices();

      expect(deviceRepository.find).toHaveBeenCalledWith({
        where: {
          gateway_id: IsNull(),
        },
        relations: ['device_type'],
        order: {
          created_at: 'DESC',
        },
      });
      expect(result).toEqual(mockAvailableDevices);
    });

    it('should return empty array when no available devices', async () => {
      jest.spyOn(deviceRepository, 'find').mockResolvedValue([]);

      const result = await service.getAvailableDevices();

      expect(result).toEqual([]);
    });

    it('should handle database errors', async () => {
      const error = new Error('Database connection failed');
      jest.spyOn(deviceRepository, 'find').mockRejectedValue(error);

      await expect(service.getAvailableDevices()).rejects.toThrow('Database connection failed');
    });

    it('should include device_type relations', async () => {
      const mockAvailableDevices = [mockDevice];
      jest.spyOn(deviceRepository, 'find').mockResolvedValue(mockAvailableDevices);

      await service.getAvailableDevices();

      expect(deviceRepository.find).toHaveBeenCalledWith({
        where: {
          gateway_id: IsNull(),
        },
        relations: ['device_type'],
        order: {
          created_at: 'DESC',
        },
      });
    });
  });

});
