import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateDeviceTypesTable1757112796691 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Create device_types table
        await queryRunner.query(`
            CREATE TABLE "device_types" (
                "id" uuid NOT NULL DEFAULT gen_random_uuid(),
                "name" character varying NOT NULL,
                "description" character varying,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_device_types_name" UNIQUE ("name"),
                CONSTRAINT "PK_device_types" PRIMARY KEY ("id")
            )
        `);

        // Create index on name for faster lookups
        await queryRunner.query(`CREATE INDEX "IDX_device_types_name" ON "device_types" ("name")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Drop table
        await queryRunner.query(`DROP TABLE "device_types"`);
    }

}
