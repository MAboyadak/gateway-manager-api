# Gateway Manager API

A robust NestJS-based REST API for managing IoT gateways and their associated devices. This system provides comprehensive CRUD operations for gateways, device management, and detailed logging capabilities.

## 📋 Project Overview

The Gateway Manager API is designed to manage IoT infrastructure by providing centralized control over gateways and their connected devices. The system enforces business rules such as device limits per gateway and maintains comprehensive audit logs for all operations.

### Key Features

- **Gateway Management**: Create, read, update, and delete gateways with validation
- **Device Management**: Attach/detach devices to/from gateways with business rule enforcement
- **Comprehensive Logging**: Track all gateway operations with detailed audit trails
- **Data Validation**: Robust input validation using class-validator
- **Database Migrations**: Automated database schema management
- **Docker Support**: Containerized deployment with Docker Compose
- **Testing**: Comprehensive unit test coverage with Jest

## 🛠 Tech Stack

- **Framework**: NestJS 11.x
- **Database**: PostgreSQL 15
- **ORM**: TypeORM 0.3.x
- **Validation**: class-validator, class-transformer
- **Testing**: Jest, Supertest
- **Containerization**: Docker, Docker Compose
- **Language**: TypeScript 5.x
- **Runtime**: Node.js 18

## 🚀 Quick Start

### Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for local development)
- Git

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd gateway-manager-api
   ```

2. **Environment Configuration**
   ```bash
   cp env.example .env
   ```
   
   Update the `.env` file with your preferred configuration:
   ```env
   NODE_ENV=development
   PORT=3000
   DB_HOST=localhost
   DB_PORT=5432
   DB_USERNAME=postgres
   DB_PASSWORD=postgres
   DB_NAME=gateway_manager
   ```

3. **Start the Application**
   ```bash
   # Using Docker Compose (Recommended)
   docker compose up -d --build
   
   # Or using npm scripts
   npm run docker:up
   ```

4. **Verify Installation**
   ```bash
   # Check if the API is running
   curl http://localhost:3000/api/gateways
   ```

The application will automatically:
- Set up the PostgreSQL database
- Run database migrations
- Seed the database with sample data
- Start the NestJS API server

## 📊 Database Schema

### Core Entities

- **Gateways**: Central management units for IoT devices
- **Devices**: Individual IoT devices that can be attached to gateways
- **Device Types**: Categorization system for different device types
- **Gateway Logs**: Comprehensive audit trail for all gateway operations

### Key Relationships

- One Gateway can have many Devices (1:N)
- One Device Type can have many Devices (1:N)
- One Gateway can have many Gateway Logs (1:N)

## 🔧 Migration Steps

The application uses TypeORM migrations for database schema management:

### Automatic Migration (Recommended)
Migrations run automatically when the application starts via the startup script.

### Manual Migration
```bash
# Generate a new migration
npm run migration:generate -- src/database/migrations/YourMigrationName

# Run migrations manually
npm run typeorm -- migration:run -d src/database/data-source.ts

# Revert migrations
npm run typeorm -- migration:revert -d src/database/data-source.ts
```

### Database Setup
```bash
# Run database setup (migrations + seeding)
npm run db:setup
```

## 📡 API Endpoints

### Base URL
```
http://localhost:3000/api
```

### Gateway Management

#### Create Gateway
```bash
curl -X POST http://localhost:3000/api/gateways \
  -H "Content-Type: application/json" \
  -d '{
    "serial_number": "GW-001-2024",
    "name": "Main Office Gateway",
    "ipv4_address": "192.168.1.100",
    "status": "active",
    "location": "Building A - Floor 1"
  }'
```

#### Get All Gateways
```bash
curl -X GET http://localhost:3000/api/gateways
```

#### Get Gateway by ID
```bash
curl -X GET http://localhost:3000/api/gateways/{gateway-id}
```

#### Update Gateway
```bash
curl -X PUT http://localhost:3000/api/gateways/{gateway-id} \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Gateway Name",
    "status": "inactive",
    "location": "New Location"
  }'
```

#### Delete Gateway
```bash
curl -X DELETE http://localhost:3000/api/gateways/{gateway-id}
```

### Device Management

#### Get All Devices
```bash
curl -X GET http://localhost:3000/api/devices
```

#### Get Available Devices (Not Attached to Any Gateway)
```bash
curl -X GET http://localhost:3000/api/devices/available
```

#### Attach Device to Gateway
```bash
curl -X POST http://localhost:3000/api/gateways/{gateway-id}/devices \
  -H "Content-Type: application/json" \
  -d '{
    "device_id": "device-uuid-here"
  }'
```

#### Detach Device from Gateway
```bash
curl -X DELETE http://localhost:3000/api/gateways/{gateway-id}/devices/{device-id}
```

## 📋 Postman Collection

### Import the following collection into Postman:

```json
{
  "info": {
    "name": "Gateway Manager API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Create Gateway",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"serial_number\": \"GW-001-2024\",\n  \"name\": \"Main Office Gateway\",\n  \"ipv4_address\": \"192.168.1.100\",\n  \"status\": \"active\",\n  \"location\": \"Building A - Floor 1\"\n}"
        },
        "url": {
          "raw": "{{baseUrl}}/gateways",
          "host": ["{{baseUrl}}"],
          "path": ["gateways"]
        }
      }
    },
    {
      "name": "Get All Gateways",
      "request": {
        "method": "GET",
        "url": {
          "raw": "{{baseUrl}}/gateways",
          "host": ["{{baseUrl}}"],
          "path": ["gateways"]
        }
      }
    },
    {
      "name": "Get Gateway by ID",
      "request": {
        "method": "GET",
        "url": {
          "raw": "{{baseUrl}}/gateways/{{gatewayId}}",
          "host": ["{{baseUrl}}"],
          "path": ["gateways", "{{gatewayId}}"]
        }
      }
    },
    {
      "name": "Update Gateway",
      "request": {
        "method": "PUT",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"name\": \"Updated Gateway Name\",\n  \"status\": \"inactive\"\n}"
        },
        "url": {
          "raw": "{{baseUrl}}/gateways/{{gatewayId}}",
          "host": ["{{baseUrl}}"],
          "path": ["gateways", "{{gatewayId}}"]
        }
      }
    },
    {
      "name": "Delete Gateway",
      "request": {
        "method": "DELETE",
        "url": {
          "raw": "{{baseUrl}}/gateways/{{gatewayId}}",
          "host": ["{{baseUrl}}"],
          "path": ["gateways", "{{gatewayId}}"]
        }
      }
    },
    {
      "name": "Attach Device",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"device_id\": \"{{deviceId}}\"\n}"
        },
        "url": {
          "raw": "{{baseUrl}}/gateways/{{gatewayId}}/devices",
          "host": ["{{baseUrl}}"],
          "path": ["gateways", "{{gatewayId}}", "devices"]
        }
      }
    },
     {
       "name": "Detach Device",
       "request": {
         "method": "DELETE",
         "url": {
           "raw": "{{baseUrl}}/gateways/{{gatewayId}}/devices/{{deviceId}}",
           "host": ["{{baseUrl}}"],
           "path": ["gateways", "{{gatewayId}}", "devices", "{{deviceId}}"]
         }
       }
     },
     {
       "name": "Get All Devices",
       "request": {
         "method": "GET",
         "url": {
           "raw": "{{baseUrl}}/devices",
           "host": ["{{baseUrl}}"],
           "path": ["devices"]
         }
       }
     },
     {
       "name": "Get Available Devices",
       "request": {
         "method": "GET",
         "url": {
           "raw": "{{baseUrl}}/devices/available",
           "host": ["{{baseUrl}}"],
           "path": ["devices", "available"]
         }
       }
     }
  ],
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:3000/api"
    },
    {
      "key": "gatewayId",
      "value": "your-gateway-id-here"
    },
    {
      "key": "deviceId",
      "value": "your-device-id-here"
    }
  ]
}
```

## 🗑️ Delete Strategy

The application implements a **cascade-aware soft delete strategy** with the following characteristics:

### Gateway Deletion Rules

1. **Prevention of Cascade Deletion**: Gateways cannot be deleted if they have attached devices
2. **Business Rule Enforcement**: Users must manually detach all devices before deleting a gateway
3. **Audit Trail Preservation**: All deletion attempts are logged in the gateway_logs table
4. **Data Integrity**: Foreign key constraints prevent orphaned records

### Device Deletion Strategy

1. **Soft Detachment**: When a device is detached from a gateway, the `gateway_id` is set to `NULL`
2. **Preservation of Device Data**: Device records remain in the database for historical tracking
3. **Reusability**: Detached devices can be reattached to other gateways

### Implementation Details

```typescript
// Gateway deletion with device check
async deleteGateway(id: string): Promise<DeleteResult> {
    const gateway = await this.getGatewayById(id);
    
    // Prevent deletion if devices are attached
    if (gateway.devices && gateway.devices.length > 0) {
        throw new BadRequestException(
            'Cannot delete gateway with attached devices. Please detach all devices first.'
        );
    }
    
    // Proceed with deletion
    const result = await this.gatewayRepository.delete(id);
    
    // Log the deletion
    await this.logGatewayAction(id, 'delete', gateway);
    
    return result;
}
```

### Benefits of This Strategy

- **Data Integrity**: Prevents accidental loss of device associations
- **Audit Compliance**: Maintains complete audit trail
- **Business Logic**: Enforces real-world constraints (devices must be managed before gateway removal)
- **Recovery**: Allows for easy restoration of device-gateway relationships

## 🧪 Testing

### Run Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:cov
```

### Test Coverage
The project maintains comprehensive test coverage including:
- Unit tests for all service methods
- Integration tests for API endpoints
- Validation testing for DTOs
- Error handling scenarios

## 🐳 Docker Commands

```bash
# Start the application
docker compose up -d --build

# Stop the application
docker compose down

# View logs
docker compose logs -f

# Rebuild and restart
docker compose up -d --build --force-recreate

# Remove volumes (WARNING: This will delete all data)
docker compose down -v
```

## 🔧 Development

### Local Development Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Database**
   ```bash
   docker compose up -d db
   ```

3. **Run Migrations**
   ```bash
   npm run db:setup
   ```

4. **Start Development Server**
   ```bash
   npm run start:dev
   ```

### Available Scripts

- `npm run build` - Build the application
- `npm run start` - Start the application
- `npm run start:dev` - Start in development mode with hot reload
- `npm run start:debug` - Start in debug mode
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier
- `npm run test` - Run tests
- `npm run test:cov` - Run tests with coverage
- `npm run migration:generate` - Generate new migration
- `npm run schema:sync` - Sync database schema

## 📝 API Response Examples

### Successful Gateway Creation
```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "serial_number": "GW-001-2024",
  "name": "Main Office Gateway",
  "ipv4_address": "192.168.1.100",
  "status": "active",
  "location": "Building A - Floor 1",
  "created_at": "2024-01-15T10:30:00.000Z",
  "updated_at": "2024-01-15T10:30:00.000Z",
  "devices": []
}
```

### Device Response Examples

#### Successful Device List
```json
[
  {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "uid": "1001",
    "vendor": "Sensirion",
    "status": "online",
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T10:30:00.000Z",
    "last_seen_at": "2024-01-15T10:30:00.000Z",
    "gateway_id": null,
    "device_type_id": "type-1",
    "device_type": {
      "id": "type-1",
      "name": "Temperature Sensor",
      "description": "Measures ambient temperature in Celsius"
    },
    "gateway": null
  }
]
```

#### Available Devices Response
```json
[
  {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "uid": "1001",
    "vendor": "Sensirion",
    "status": "online",
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T10:30:00.000Z",
    "last_seen_at": "2024-01-15T10:30:00.000Z",
    "gateway_id": null,
    "device_type_id": "type-1",
    "device_type": {
      "id": "type-1",
      "name": "Temperature Sensor",
      "description": "Measures ambient temperature in Celsius"
    }
  }
]
```

### Error Response
```json
{
  "statusCode": 400,
  "message": "Cannot delete gateway with attached devices. Please detach all devices first.",
  "error": "Bad Request"
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the existing documentation
- Review the test files for usage examples

---

**Note**: This API is designed for internal use and includes comprehensive logging and validation. Ensure proper security measures are in place when deploying to production environments.
