import { IsString, IsNotEmpty, IsIP, IsOptional, IsEnum, MaxLength } from 'class-validator';

export class CreateGatewayDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  serial_number: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @IsIP(4, { message: 'Must be a valid IPv4 address' })
  ipv4_address: string;

  @IsOptional()
  @IsEnum(['active', 'inactive', 'decommissioned'], {
    message: 'Status must be one of: active, inactive, decommissioned'
  })
  status?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  location?: string;
}
