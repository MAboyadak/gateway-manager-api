import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateUpdatedAtTriggers1757112880595 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Create function to update updated_at timestamp
        await queryRunner.query(`
            CREATE OR REPLACE FUNCTION update_updated_at_column()
            RETURNS TRIGGER AS $$
            BEGIN
                NEW.updated_at = NOW();
                RETURN NEW;
            END;
            $$ language 'plpgsql'
        `);

        // Create triggers for updated_at columns
        await queryRunner.query(`
            CREATE TRIGGER update_gateways_updated_at 
            BEFORE UPDATE ON "gateways" 
            FOR EACH ROW EXECUTE FUNCTION update_updated_at_column()
        `);
        await queryRunner.query(`
            CREATE TRIGGER update_devices_updated_at 
            BEFORE UPDATE ON "devices" 
            FOR EACH ROW EXECUTE FUNCTION update_updated_at_column()
        `);
        await queryRunner.query(`
            CREATE TRIGGER update_device_types_updated_at 
            BEFORE UPDATE ON "device_types" 
            FOR EACH ROW EXECUTE FUNCTION update_updated_at_column()
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Drop triggers
        await queryRunner.query(`DROP TRIGGER IF EXISTS update_device_types_updated_at ON "device_types"`);
        await queryRunner.query(`DROP TRIGGER IF EXISTS update_devices_updated_at ON "devices"`);
        await queryRunner.query(`DROP TRIGGER IF EXISTS update_gateways_updated_at ON "gateways"`);

        // Drop function
        await queryRunner.query(`DROP FUNCTION IF EXISTS update_updated_at_column()`);
    }

}
