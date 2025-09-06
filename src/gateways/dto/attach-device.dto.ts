import { IsUUID, IsNotEmpty } from 'class-validator';

export class AttachDeviceDto {
  @IsUUID(4, { message: 'Must be a valid UUID' })
  @IsNotEmpty()
  device_id: string;
}
