# Multi-stage build for production optimization
FROM node:18-alpine AS builder
WORKDIR /usr/src/app
COPY package*.json ./
RUN npm ci && npm cache clean --force
COPY . .
RUN npm run build

# Production stage
FROM node:18-alpine AS production
WORKDIR /usr/src/app
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

# Copy built application from builder stage
COPY --from=builder /usr/src/app/dist ./dist

# Copy source files for database setup
COPY --from=builder /usr/src/app/src ./src
COPY --from=builder /usr/src/app/tsconfig*.json ./

# Install ts-node for running TypeScript files
RUN npm install -g ts-node

EXPOSE 3000

# Create startup script
RUN echo '#!/bin/sh' > /usr/src/app/start.sh && \
    echo 'echo "Waiting for database to be ready..."' >> /usr/src/app/start.sh && \
    echo 'sleep 10' >> /usr/src/app/start.sh && \
    echo 'echo "Setting up database..."' >> /usr/src/app/start.sh && \
    echo 'npm run db:setup' >> /usr/src/app/start.sh && \
    echo 'echo "Starting application..."' >> /usr/src/app/start.sh && \
    echo 'node dist/main' >> /usr/src/app/start.sh && \
    chmod +x /usr/src/app/start.sh

# Start the application
CMD ["/usr/src/app/start.sh"]
