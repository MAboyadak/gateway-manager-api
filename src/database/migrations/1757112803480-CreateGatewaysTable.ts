import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateGatewaysTable1757112803480 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Create gateways table
        await queryRunner.query(`
            CREATE TABLE "gateways" (
                "id" uuid NOT NULL DEFAULT gen_random_uuid(),
                "serial_number" character varying NOT NULL,
                "name" character varying NOT NULL,
                "ipv4_address" inet NOT NULL,
                "status" character varying NOT NULL DEFAULT 'active',
                "location" character varying,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_gateways_serial_number" UNIQUE ("serial_number"),
                CONSTRAINT "UQ_gateways_ipv4_address" UNIQUE ("ipv4_address"),
                CONSTRAINT "CHK_gateways_status" CHECK ("status" IN ('active', 'inactive', 'decommissioned')),
                CONSTRAINT "PK_gateways" PRIMARY KEY ("id")
            )
        `);

        // Create indexes for better performance
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_gateways_serial_number" ON "gateways" ("serial_number")`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_gateways_ipv4_address" ON "gateways" ("ipv4_address")`);
        await queryRunner.query(`CREATE INDEX "IDX_gateways_status" ON "gateways" ("status")`);
        await queryRunner.query(`CREATE INDEX "IDX_gateways_created_at" ON "gateways" ("created_at")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Drop table
        await queryRunner.query(`DROP TABLE "gateways"`);
    }

}
