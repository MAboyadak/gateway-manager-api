import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Device } from "./device.entity";

@Entity({name: 'device_types'})
export class DeviceType {
    @PrimaryGeneratedColumn('uuid')
    id:string;

    @Column({nullable: false, unique: true})
    name:string;

    @Column({nullable: true})
    description:string;

    @OneToMany(() => Device, (device) => device.device_type)
    devices: Device[];
}