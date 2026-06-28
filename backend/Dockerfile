FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci --only=production=false

# Generate Prisma client
COPY prisma ./prisma/
RUN npx prisma generate

# Build TypeScript
COPY . .
RUN npm run build

# ─── Production image ─────────────────────────────────────────────────────────
FROM node:20-alpine AS runner

WORKDIR /app

# Install PM2 globally
RUN npm install -g pm2

# Copy built artifacts
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/prisma ./prisma
COPY package*.json ./

# Create uploads directory
RUN mkdir -p /app/uploads

EXPOSE 3001

# Run migrations then start with PM2
CMD ["sh", "-c", "npx prisma migrate deploy && pm2-runtime dist/app.js"]
