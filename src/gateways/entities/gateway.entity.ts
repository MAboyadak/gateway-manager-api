import { Column, Entity, Index, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Device } from '../../devices/entities/device.entity';
import { GatewayLog } from './gateway-log.entity';

@Entity({name: 'gateways'})
export class Gateway {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  @Index({unique: true})
  serial_number: string;

  @Column({nullable: false})
  name: string;

  @Column({type: 'inet', unique: true})
  ipv4_address: string;

  @Column({type: 'enum', enum: ['active', 'inactive','decommissioned'], default: 'active'})
  status: string;

  @Column({nullable: true})
  location: string;

  @CreateDateColumn({type: 'timestamptz', default: () => 'now()' })
  created_at: Date;

  @UpdateDateColumn({type: 'timestamptz', default: () => 'now()' })
  updated_at: Date;

  @OneToMany(() => Device, (device) => device.gateway, {cascade: false})
  devices: Device[];
}