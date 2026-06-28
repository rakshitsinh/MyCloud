import { Server as HttpServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

let io: SocketIOServer;

/**
 * Initialise Socket.IO and attach it to the HTTP server.
 * Call this once after creating the Express HTTP server.
 */
export function initSocket(httpServer: HttpServer): SocketIOServer {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: env.CORS_ORIGIN,
      methods: ['GET', 'POST'],
    },
    // Use websocket transport first, fall back to polling
    transports: ['websocket', 'polling'],
  });

  io.use((socket, next) => {
    try {
      const authToken =
        typeof socket.handshake.auth?.token === 'string'
          ? socket.handshake.auth.token
          : null;

      if (!authToken) {
        return next(new Error('Authentication required'));
      }

      const decoded = jwt.verify(authToken, env.JWT_SECRET) as { userId: string };
      socket.data.userId = decoded.userId;
      next();
    } catch {
      next(new Error('Invalid socket token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);
    const userId = socket.data.userId as string | undefined;
    if (userId) {
      socket.join(`user:${userId}`);
      console.log(`   └─ joined room user:${userId}`);
    }

    socket.on('disconnect', () => {
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });

  return io;
}

/**
 * Returns the singleton Socket.IO instance.
 * Throws if called before initSocket().
 */
export function getIO(): SocketIOServer {
  if (!io) throw new Error('Socket.IO not initialised. Call initSocket() first.');
  return io;
}

/**
 * Emit an upload-progress event to a specific user's room.
 */
export function emitUploadProgress(
  userId: string,
  payload: { fileId?: string; filename: string; progress: number; status: 'uploading' | 'done' | 'error' }
): void {
  if (io) {
    io.to(`user:${userId}`).emit('upload:progress', payload);
  }
}
