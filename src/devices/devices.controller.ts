import { Controller, Get } from '@nestjs/common';
import { DevicesService } from './devices.service';
import { Device } from './entities/device.entity';

@Controller('devices')
export class DevicesController {
  constructor(private readonly devicesService: DevicesService) {}

  @Get()
  async getAllDevices(): Promise<Device[]> {
    return this.devicesService.getAllDevices();
  }

  @Get('available')
  async getAvailableDevices(): Promise<Device[]> {
    return this.devicesService.getAvailableDevices();
  }
}
