import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateDevicesTable1757112814164 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Create devices table
        await queryRunner.query(`
            CREATE TABLE "devices" (
                "id" uuid NOT NULL DEFAULT gen_random_uuid(),
                "uid" bigint NOT NULL,
                "vendor" character varying NOT NULL,
                "status" character varying NOT NULL DEFAULT 'offline',
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                "last_seen_at" TIMESTAMP,
                "gateway_id" uuid,
                "device_type_id" uuid,
                CONSTRAINT "UQ_devices_uid" UNIQUE ("uid"),
                CONSTRAINT "CHK_devices_status" CHECK ("status" IN ('online', 'offline', 'maintenance')),
                CONSTRAINT "PK_devices" PRIMARY KEY ("id")
            )
        `);

        // Create indexes for better performance
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_devices_uid" ON "devices" ("uid")`);
        await queryRunner.query(`CREATE INDEX "IDX_devices_gateway_id" ON "devices" ("gateway_id")`);
        await queryRunner.query(`CREATE INDEX "IDX_devices_device_type_id" ON "devices" ("device_type_id")`);
        await queryRunner.query(`CREATE INDEX "IDX_devices_status" ON "devices" ("status")`);
        await queryRunner.query(`CREATE INDEX "IDX_devices_vendor" ON "devices" ("vendor")`);
        await queryRunner.query(`CREATE INDEX "IDX_devices_last_seen_at" ON "devices" ("last_seen_at")`);

        // Add foreign key constraints
        await queryRunner.query(`
            ALTER TABLE "devices" 
            ADD CONSTRAINT "FK_devices_gateway_id" 
            FOREIGN KEY ("gateway_id") REFERENCES "gateways"("id") ON DELETE SET NULL
        `);
        await queryRunner.query(`
            ALTER TABLE "devices" 
            ADD CONSTRAINT "FK_devices_device_type_id" 
            FOREIGN KEY ("device_type_id") REFERENCES "device_types"("id") ON DELETE SET NULL
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Drop foreign key constraints
        await queryRunner.query(`ALTER TABLE "devices" DROP CONSTRAINT IF EXISTS "FK_devices_device_type_id"`);
        await queryRunner.query(`ALTER TABLE "devices" DROP CONSTRAINT IF EXISTS "FK_devices_gateway_id"`);
        
        // Drop table
        await queryRunner.query(`DROP TABLE "devices"`);
    }

}
