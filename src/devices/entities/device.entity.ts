import { Gateway } from "../../gateways/entities/gateway.entity";
import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { DeviceType } from "./device-type.entity";

@Entity({name: 'devices'})
export class Device {
    @PrimaryGeneratedColumn('uuid')
    id:string;

    @Column({type: 'bigint', unique: true})
    @Index({unique: true})
    uid:string;

    @Column({nullable: false})
    vendor:string;

    @Column({type: 'enum', enum: ['online', 'offline', 'maintenance'], default: 'offline'})
    status:string;

    @CreateDateColumn({type: 'timestamptz', default: () => 'now()' })
    created_at:Date;

    @UpdateDateColumn({type: 'timestamptz', default: () => 'now()' })
    updated_at:Date;

    @Column({type: 'timestamptz', nullable: true})
    last_seen_at:Date;

    @Column({type: 'uuid', nullable: true})
    gateway_id:string | null;

    @Column({type: 'uuid', nullable: true})
    device_type_id:string;

    @ManyToOne(() => Gateway, {nullable: true, onDelete: 'SET NULL'})
    @JoinColumn({name: 'gateway_id'})
    gateway?:Gateway;

    @ManyToOne(() => DeviceType, {nullable: true, onDelete: 'SET NULL'})
    @JoinColumn({name: 'device_type_id'})
    device_type?:DeviceType;
}