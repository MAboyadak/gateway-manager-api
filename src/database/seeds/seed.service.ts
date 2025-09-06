import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DeviceType } from '../../devices/entities/device-type.entity';
import { Gateway } from '../../gateways/entities/gateway.entity';
import { Device } from '../../devices/entities/device.entity';
import { GatewayLog } from '../../gateways/entities/gateway-log.entity';

@Injectable()
export class SeedService {
  constructor(
    @InjectRepository(DeviceType)
    private deviceTypeRepository: Repository<DeviceType>,
    @InjectRepository(Gateway)
    private gatewayRepository: Repository<Gateway>,
    @InjectRepository(Device)
    private deviceRepository: Repository<Device>,
    @InjectRepository(GatewayLog)
    private gatewayLogRepository: Repository<GatewayLog>,
  ) {}

  async seed(): Promise<void> {
    console.log('🌱 Starting database seeding...');

    // Check if data already exists
    const existingDeviceTypes = await this.deviceTypeRepository.count();
    if (existingDeviceTypes > 0) {
      console.log('⚠️  Database already seeded, skipping...');
      return;
    }

    try {
      // Seed device types
      await this.seedDeviceTypes();
      
      // Seed gateways
      await this.seedGateways();
      
      // Seed devices
      await this.seedDevices();
      
      // Seed gateway logs
      await this.seedGatewayLogs();

      console.log('✅ Database seeding completed successfully!');
    } catch (error) {
      console.error('❌ Error during seeding:', error);
      throw error;
    }
  }

  private async seedDeviceTypes(): Promise<void> {
    console.log('📱 Seeding device types...');
    
    const deviceTypes = [
      { name: 'Temperature Sensor', description: 'Measures ambient temperature in Celsius' },
      { name: 'Humidity Sensor', description: 'Measures relative humidity percentage' },
      { name: 'Motion Sensor', description: 'Detects movement and presence' },
      { name: 'Light Sensor', description: 'Measures light intensity in lux' },
      { name: 'Pressure Sensor', description: 'Measures atmospheric pressure' },
      { name: 'Smart Switch', description: 'Controls electrical devices remotely' },
      { name: 'Smart Bulb', description: 'LED bulb with dimming and color control' },
      { name: 'Door Lock', description: 'Electronic door lock with keypad and app control' },
      { name: 'Security Camera', description: 'IP camera with motion detection and recording' },
      { name: 'Air Quality Monitor', description: 'Measures air quality metrics including CO2, PM2.5, etc.' },
    ];

    for (const deviceType of deviceTypes) {
      const entity = this.deviceTypeRepository.create(deviceType);
      await this.deviceTypeRepository.save(entity);
    }

    console.log(`✅ Seeded ${deviceTypes.length} device types`);
  }

  private async seedGateways(): Promise<void> {
    console.log('🌐 Seeding gateways...');
    
    const gateways = [
      {
        serial_number: 'GW-001-2024',
        name: 'Main Office Gateway',
        ipv4_address: '192.168.1.100',
        status: 'active',
        location: 'Building A - Floor 1 - Server Room',
      },
      {
        serial_number: 'GW-002-2024',
        name: 'Warehouse Gateway',
        ipv4_address: '192.168.1.101',
        status: 'active',
        location: 'Building B - Floor 1 - Storage Area',
      },
      {
        serial_number: 'GW-003-2024',
        name: 'Production Gateway',
        ipv4_address: '192.168.1.102',
        status: 'active',
        location: 'Building C - Floor 2 - Production Floor',
      },
      {
        serial_number: 'GW-004-2024',
        name: 'Lab Gateway',
        ipv4_address: '192.168.1.103',
        status: 'inactive',
        location: 'Building A - Floor 3 - Research Lab',
      },
      {
        serial_number: 'GW-005-2024',
        name: 'Parking Gateway',
        ipv4_address: '192.168.1.104',
        status: 'active',
        location: 'Building A - Basement - Parking Garage',
      },
      {
        serial_number: 'GW-006-2024',
        name: 'Conference Gateway',
        ipv4_address: '192.168.1.105',
        status: 'active',
        location: 'Building A - Floor 2 - Conference Center',
      },
      {
        serial_number: 'GW-007-2024',
        name: 'Old Gateway',
        ipv4_address: '192.168.1.106',
        status: 'decommissioned',
        location: 'Building A - Floor 1 - Old Server Room',
      },
      {
        serial_number: 'GW-008-2024',
        name: 'Remote Office Gateway',
        ipv4_address: '10.0.0.100',
        status: 'active',
        location: 'Remote Office - Branch Location',
      },
      {
        serial_number: 'GW-009-2024',
        name: 'Test Gateway',
        ipv4_address: '192.168.1.107',
        status: 'active',
        location: 'Building A - Floor 1 - Test Lab',
      },
      {
        serial_number: 'GW-010-2024',
        name: 'Backup Gateway',
        ipv4_address: '192.168.1.108',
        status: 'inactive',
        location: 'Building A - Floor 1 - Backup Server Room',
      },
    ];

    for (const gateway of gateways) {
      const entity = this.gatewayRepository.create(gateway);
      await this.gatewayRepository.save(entity);
    }

    console.log(`✅ Seeded ${gateways.length} gateways`);
  }

  private async seedDevices(): Promise<void> {
    console.log('📱 Seeding devices...');
    
    // Get seeded data for relationships
    const deviceTypes = await this.deviceTypeRepository.find();
    const gateways = await this.gatewayRepository.find();
    
    const temperatureSensor = deviceTypes.find(dt => dt.name === 'Temperature Sensor');
    const humiditySensor = deviceTypes.find(dt => dt.name === 'Humidity Sensor');
    const smartBulb = deviceTypes.find(dt => dt.name === 'Smart Bulb');
    const motionSensor = deviceTypes.find(dt => dt.name === 'Motion Sensor');
    const pressureSensor = deviceTypes.find(dt => dt.name === 'Pressure Sensor');
    const smartSwitch = deviceTypes.find(dt => dt.name === 'Smart Switch');
    const securityCamera = deviceTypes.find(dt => dt.name === 'Security Camera');
    const doorLock = deviceTypes.find(dt => dt.name === 'Door Lock');
    const airQualityMonitor = deviceTypes.find(dt => dt.name === 'Air Quality Monitor');

    const mainOffice = gateways.find(g => g.serial_number === 'GW-001-2024');
    const warehouse = gateways.find(g => g.serial_number === 'GW-002-2024');
    const production = gateways.find(g => g.serial_number === 'GW-003-2024');
    const lab = gateways.find(g => g.serial_number === 'GW-004-2024');
    const parking = gateways.find(g => g.serial_number === 'GW-005-2024');
    const conference = gateways.find(g => g.serial_number === 'GW-006-2024');

    const devices = [
      // Main Office Gateway devices
      { uid: '1001', vendor: 'Sensirion', status: 'online', last_seen_at: new Date(Date.now() - 5 * 60 * 1000), gateway_id: mainOffice?.id, device_type_id: temperatureSensor?.id },
      { uid: '1002', vendor: 'Sensirion', status: 'online', last_seen_at: new Date(Date.now() - 2 * 60 * 1000), gateway_id: mainOffice?.id, device_type_id: humiditySensor?.id },
      { uid: '1003', vendor: 'Philips', status: 'online', last_seen_at: new Date(Date.now() - 1 * 60 * 1000), gateway_id: mainOffice?.id, device_type_id: smartBulb?.id },
      { uid: '1004', vendor: 'Xiaomi', status: 'offline', last_seen_at: new Date(Date.now() - 60 * 60 * 1000), gateway_id: mainOffice?.id, device_type_id: motionSensor?.id },
      
      // Warehouse Gateway devices
      { uid: '2001', vendor: 'Bosch', status: 'online', last_seen_at: new Date(Date.now() - 3 * 60 * 1000), gateway_id: warehouse?.id, device_type_id: temperatureSensor?.id },
      { uid: '2002', vendor: 'Honeywell', status: 'online', last_seen_at: new Date(Date.now() - 1 * 60 * 1000), gateway_id: warehouse?.id, device_type_id: pressureSensor?.id },
      { uid: '2003', vendor: 'Schneider Electric', status: 'maintenance', last_seen_at: new Date(Date.now() - 30 * 60 * 1000), gateway_id: warehouse?.id, device_type_id: smartSwitch?.id },
      { uid: '2004', vendor: 'Samsung', status: 'online', last_seen_at: new Date(Date.now() - 2 * 60 * 1000), gateway_id: warehouse?.id, device_type_id: securityCamera?.id },
      
      // Production Gateway devices
      { uid: '3001', vendor: 'ABB', status: 'online', last_seen_at: new Date(Date.now() - 1 * 60 * 1000), gateway_id: production?.id, device_type_id: temperatureSensor?.id },
      { uid: '3002', vendor: 'Siemens', status: 'online', last_seen_at: new Date(Date.now() - 30 * 1000), gateway_id: production?.id, device_type_id: humiditySensor?.id },
      { uid: '3003', vendor: 'Omron', status: 'online', last_seen_at: new Date(Date.now() - 1 * 60 * 1000), gateway_id: production?.id, device_type_id: motionSensor?.id },
      { uid: '3004', vendor: 'Yale', status: 'offline', last_seen_at: new Date(Date.now() - 2 * 60 * 60 * 1000), gateway_id: production?.id, device_type_id: doorLock?.id },
      
      // Lab Gateway devices (inactive gateway)
      { uid: '4001', vendor: 'Arduino', status: 'offline', last_seen_at: new Date(Date.now() - 24 * 60 * 60 * 1000), gateway_id: lab?.id, device_type_id: temperatureSensor?.id },
      { uid: '4002', vendor: 'Raspberry Pi', status: 'offline', last_seen_at: new Date(Date.now() - 24 * 60 * 60 * 1000), gateway_id: lab?.id, device_type_id: airQualityMonitor?.id },
      
      // Parking Gateway devices
      { uid: '5001', vendor: 'Hikvision', status: 'online', last_seen_at: new Date(Date.now() - 5 * 60 * 1000), gateway_id: parking?.id, device_type_id: securityCamera?.id },
      { uid: '5002', vendor: 'Axis', status: 'online', last_seen_at: new Date(Date.now() - 3 * 60 * 1000), gateway_id: parking?.id, device_type_id: securityCamera?.id },
      { uid: '5003', vendor: 'Dahua', status: 'online', last_seen_at: new Date(Date.now() - 1 * 60 * 1000), gateway_id: parking?.id, device_type_id: motionSensor?.id },
      
      // Conference Gateway devices
      { uid: '6001', vendor: 'Cisco', status: 'online', last_seen_at: new Date(Date.now() - 2 * 60 * 1000), gateway_id: conference?.id, device_type_id: smartSwitch?.id },
      { uid: '6002', vendor: 'Lutron', status: 'online', last_seen_at: new Date(Date.now() - 1 * 60 * 1000), gateway_id: conference?.id, device_type_id: smartSwitch?.id },
      { uid: '6003', vendor: 'Philips Hue', status: 'online', last_seen_at: new Date(Date.now() - 30 * 1000), gateway_id: conference?.id, device_type_id: smartBulb?.id },
      
      // Unattached devices (no gateway)
      { uid: '9991', vendor: 'Generic', status: 'offline', last_seen_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), gateway_id: null, device_type_id: temperatureSensor?.id },
      { uid: '9992', vendor: 'Generic', status: 'offline', last_seen_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), gateway_id: null, device_type_id: humiditySensor?.id },
      { uid: '9993', vendor: 'Generic', status: 'offline', last_seen_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), gateway_id: null, device_type_id: motionSensor?.id },
    ];

    for (const device of devices) {
      const entity = this.deviceRepository.create(device);
      await this.deviceRepository.save(entity);
    }

    console.log(`✅ Seeded ${devices.length} devices`);
  }

  private async seedGatewayLogs(): Promise<void> {
    console.log('📝 Seeding gateway logs...');
    
    const gateways = await this.gatewayRepository.find();
    const mainOffice = gateways.find(g => g.serial_number === 'GW-001-2024');
    const warehouse = gateways.find(g => g.serial_number === 'GW-002-2024');
    const production = gateways.find(g => g.serial_number === 'GW-003-2024');
    const lab = gateways.find(g => g.serial_number === 'GW-004-2024');
    const parking = gateways.find(g => g.serial_number === 'GW-005-2024');
    const conference = gateways.find(g => g.serial_number === 'GW-006-2024');
    const test = gateways.find(g => g.serial_number === 'GW-009-2024');

    const logs = [
      // Main Office Gateway logs
      { gateway_id: mainOffice?.id, action: 'create', details: { message: 'Gateway initialized', version: '1.0.0' }, created_at: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      { gateway_id: mainOffice?.id, action: 'update', details: { field: 'status', old_value: 'inactive', new_value: 'active' }, created_at: new Date(Date.now() - 23 * 60 * 60 * 1000) },
      { gateway_id: mainOffice?.id, action: 'read', details: { operation: 'device_list', device_count: 4 }, created_at: new Date(Date.now() - 60 * 60 * 1000) },
      { gateway_id: mainOffice?.id, action: 'update', details: { field: 'location', old_value: 'Server Room', new_value: 'Building A - Floor 1 - Server Room' }, created_at: new Date(Date.now() - 30 * 60 * 1000) },
      
      // Warehouse Gateway logs
      { gateway_id: warehouse?.id, action: 'create', details: { message: 'Gateway deployed to warehouse', location: 'Building B - Floor 1 - Storage Area' }, created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
      { gateway_id: warehouse?.id, action: 'update', details: { field: 'ipv4_address', old_value: '192.168.1.101', new_value: '192.168.1.101' }, created_at: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      { gateway_id: warehouse?.id, action: 'read', details: { operation: 'device_status_check', online_devices: 3, offline_devices: 0, maintenance_devices: 1 }, created_at: new Date(Date.now() - 30 * 60 * 1000) },
      
      // Production Gateway logs
      { gateway_id: production?.id, action: 'create', details: { message: 'Production gateway setup', environment: 'production', critical: true }, created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
      { gateway_id: production?.id, action: 'update', details: { field: 'status', old_value: 'inactive', new_value: 'active', reason: 'system_ready' }, created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 12 * 60 * 60 * 1000) },
      { gateway_id: production?.id, action: 'read', details: { operation: 'health_check', status: 'healthy', uptime: '2d 12h 30m' }, created_at: new Date(Date.now() - 15 * 60 * 1000) },
      
      // Lab Gateway logs (inactive)
      { gateway_id: lab?.id, action: 'create', details: { message: 'Lab gateway created for testing', environment: 'development' }, created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      { gateway_id: lab?.id, action: 'update', details: { field: 'status', old_value: 'active', new_value: 'inactive', reason: 'maintenance_mode' }, created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
      
      // Parking Gateway logs
      { gateway_id: parking?.id, action: 'create', details: { message: 'Parking security gateway deployed', security_level: 'high' }, created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
      { gateway_id: parking?.id, action: 'read', details: { operation: 'security_scan', cameras_active: 3, motion_detectors: 1 }, created_at: new Date(Date.now() - 60 * 60 * 1000) },
      
      // Conference Gateway logs
      { gateway_id: conference?.id, action: 'create', details: { message: 'Conference room automation setup', features: ['lighting', 'audio', 'video'] }, created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
      { gateway_id: conference?.id, action: 'update', details: { field: 'location', old_value: 'Conference Room', new_value: 'Building A - Floor 2 - Conference Center' }, created_at: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      { gateway_id: conference?.id, action: 'read', details: { operation: 'meeting_room_status', room_occupied: false, devices_ready: true }, created_at: new Date(Date.now() - 10 * 60 * 1000) },
      
      // Test Gateway logs
      { gateway_id: test?.id, action: 'create', details: { message: 'Test gateway for development', environment: 'testing' }, created_at: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      { gateway_id: test?.id, action: 'update', details: { field: 'status', old_value: 'inactive', new_value: 'active', reason: 'testing_phase' }, created_at: new Date(Date.now() - 12 * 60 * 60 * 1000) },
      { gateway_id: test?.id, action: 'read', details: { operation: 'test_device_connection', test_passed: true, response_time: '45ms' }, created_at: new Date(Date.now() - 5 * 60 * 1000) },
    ];

    for (const log of logs) {
      const entity = this.gatewayLogRepository.create(log);
      await this.gatewayLogRepository.save(entity);
    }

    console.log(`✅ Seeded ${logs.length} gateway logs`);
  }
}
