import { IsString, IsOptional, IsIP, IsEnum, MaxLength } from 'class-validator';

export class UpdateGatewayDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  name?: string;

  @IsOptional()
  @IsIP(4, { message: 'Must be a valid IPv4 address' })
  ipv4_address?: string;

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
