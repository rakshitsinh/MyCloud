import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';

import { env } from './config/env';
import { prisma } from './config/database';
import { initSocket } from './socket';
import { errorHandler } from './middleware/error.middleware';

// Routes
import authRoutes from './routes/auth.routes';
import fileRoutes from './routes/file.routes';
import folderRoutes from './routes/folder.routes';
import storageRoutes from './routes/storage.routes';

// ─── App Bootstrap ────────────────────────────────────────────────────────────

const app = express();
const httpServer = http.createServer(app);

// Initialise Socket.IO
initSocket(httpServer);

// ─── Global Middleware ────────────────────────────────────────────────────────

// Security headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// CORS
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Request logging (dev only)
if (env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting
app.use(
  rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: env.RATE_LIMIT_MAX,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests, please slow down.' },
  })
);

// ─── API Routes ───────────────────────────────────────────────────────────────

app.use('/api/auth', authRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/folders', folderRoutes);
app.use('/api/storage', storageRoutes);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'MyCloud API is running', timestamp: new Date().toISOString() });
});

// 404 handler for unmatched API routes
app.use('/api/*', (_req, res) => {
  res.status(404).json({ success: false, message: 'API endpoint not found' });
});

// ─── Serve Frontend (Standalone Mode) ─────────────────────────────────────────
const frontendPath = path.join(__dirname, '../../frontend/dist');
app.use(express.static(frontendPath));

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});


// ─── Global Error Handler ─────────────────────────────────────────────────────
// Must be registered AFTER all routes
app.use(errorHandler);

// ─── Start Server ─────────────────────────────────────────────────────────────

import { startCloudflareTunnel } from './tunnel';

async function start(): Promise<void> {
  try {
    // Verify DB connection on startup
    await prisma.$connect();
    console.log('✅ Database connected');

    httpServer.listen(env.PORT, () => {
      console.log(`🚀 MyCloud running on http://localhost:${env.PORT}`);
      console.log(`   Environment : ${env.NODE_ENV}`);
      console.log(`   Upload dir  : ${path.resolve(env.UPLOAD_DIR)}`);

      if (env.TUNNEL_ENABLED) {
        // Small delay so the server is fully ready before accepting tunnel traffic
        setTimeout(() => startCloudflareTunnel(env.PORT), 2000);
      }
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received — shutting down gracefully');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received — shutting down gracefully');
  await prisma.$disconnect();
  process.exit(0);
});

start();
