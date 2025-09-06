import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Gateway } from './gateway.entity';

@Entity({name: 'gateway_logs'})
export class GatewayLog {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({type: 'uuid'})
    gateway_id: string;

    @Column({type: 'enum', enum: ['create', 'update', 'delete', 'read']})
    action: string;

    @Column({type: 'jsonb', nullable: true})
    details: any;
 
    @CreateDateColumn({type: 'timestamptz', default: () => 'now()' })
    created_at: Date;
}