import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { DataSource } from 'typeorm';
import { SeedService } from './seeds/seed.service';

async function startup() {
  console.log('🚀 Starting Gateway Manager API...');
  
  try {
    // Create app context
    const app = await NestFactory.createApplicationContext(AppModule);
    
    // Get the data source
    const dataSource = app.get(DataSource);
    
    // Run migrations
    console.log('📦 Running database migrations...');
    await dataSource.runMigrations();
    console.log('✅ Migrations completed successfully!');
    
    // Run seeds
    console.log('🌱 Running database seeding...');
    const seedService = app.get(SeedService);
    await seedService.seed();
    console.log('✅ Seeding completed successfully!');
    
    // Close the app context
    await app.close();
    
    console.log('🎉 Database setup completed successfully!');
  } catch (error) {
    console.error('❌ Database setup failed:', error);
    process.exit(1);
  }
}

startup();
