import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Device } from './entities/device.entity';

@Injectable()
export class DevicesService {
  constructor(
    @InjectRepository(Device)
    private readonly deviceRepository: Repository<Device>,
  ) {}

  async getAllDevices(): Promise<Device[]> {
    return this.deviceRepository.find({
      relations: ['device_type'],
      order: {
        created_at: 'DESC',
      },
    });
  }

  async getAvailableDevices(): Promise<Device[]> {
    return this.deviceRepository.find({
      where: {
        gateway_id: IsNull(),
      },
      relations: ['device_type'],
      order: {
        created_at: 'DESC',
      },
    });
  }
}
