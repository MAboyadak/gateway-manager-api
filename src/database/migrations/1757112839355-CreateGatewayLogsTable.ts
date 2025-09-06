import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateGatewayLogsTable1757112839355 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Create gateway_logs table
        await queryRunner.query(`
            CREATE TABLE "gateway_logs" (
                "id" uuid NOT NULL DEFAULT gen_random_uuid(),
                "gateway_id" uuid NOT NULL,
                "action" character varying NOT NULL,
                "details" jsonb,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "CHK_gateway_logs_action" CHECK ("action" IN ('create', 'update', 'delete', 'read')),
                CONSTRAINT "PK_gateway_logs" PRIMARY KEY ("id")
            )
        `);

        // Create indexes for better performance
        await queryRunner.query(`CREATE INDEX "IDX_gateway_logs_gateway_id" ON "gateway_logs" ("gateway_id")`);
        await queryRunner.query(`CREATE INDEX "IDX_gateway_logs_action" ON "gateway_logs" ("action")`);
        await queryRunner.query(`CREATE INDEX "IDX_gateway_logs_created_at" ON "gateway_logs" ("created_at")`);
        await queryRunner.query(`CREATE INDEX "IDX_gateway_logs_details" ON "gateway_logs" USING GIN ("details")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Drop table
        await queryRunner.query(`DROP TABLE "gateway_logs"`);
    }

}
