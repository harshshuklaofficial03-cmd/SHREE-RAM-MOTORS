import mongoose from 'mongoose';
import { NextResponse } from 'next/server';

/**
 * Global cache interface for Mongoose connection across Next.js hot reloads.
 */
interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

let cached = global.mongooseCache;

if (!cached) {
  cached = global.mongooseCache = { conn: null, promise: null };
}

export type StorageMode = 'mongodb' | 'demo';

export class DatabaseUnavailableError extends Error {
  readonly code: 'DATABASE_NOT_CONFIGURED' | 'DATABASE_CONNECTION_FAILED';
  readonly statusCode: number;

  constructor(
    code: 'DATABASE_NOT_CONFIGURED' | 'DATABASE_CONNECTION_FAILED',
    message: string,
  ) {
    super(message);
    this.name = 'DatabaseUnavailableError';
    this.code = code;
    this.statusCode = 503;
  }
}

/**
 * Check whether MONGODB_URI is populated with a valid MongoDB scheme.
 */
export function isMongoConfigured(): boolean {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) return false;
  return /^mongodb(\+srv)?:\/\/.+/i.test(uri);
}

/**
 * Demo mode is NEVER permitted in production and is NEVER activated silently.
 * Outside production, it is enabled only when ALLOW_DEMO_MODE === 'true'.
 */
export function isDemoModeEnabled(): boolean {
  if (process.env.NODE_ENV === 'production') {
    return false;
  }
  return process.env.ALLOW_DEMO_MODE === 'true';
}

/**
 * Connect to MongoDB using Mongoose with global connection caching.
 * Prevents multiple connections during Next.js App Router hot reloads.
 */
export async function connectToDatabase(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI?.trim();

  if (!uri || !/^mongodb(\+srv)?:\/\/.+/i.test(uri)) {
    throw new DatabaseUnavailableError(
      'DATABASE_NOT_CONFIGURED',
      'MONGODB_URI is not configured. Set a valid MongoDB Atlas or local URI in apps/web/.env.local.',
    );
  }

  // If already connected, return cached connection
  if (cached!.conn && cached!.conn.connection.readyState === 1) {
    return cached!.conn;
  }

  if (!cached!.promise) {
    const opts: mongoose.ConnectOptions = {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,
      socketTimeoutMS: 45000,
    };

    cached!.promise = mongoose.connect(uri, opts).then((m) => m);
  }

  try {
    cached!.conn = await cached!.promise;
  } catch (err: unknown) {
    cached!.promise = null;
    cached!.conn = null;
    const msg = err instanceof Error ? err.message : 'Unable to connect to MongoDB';
    throw new DatabaseUnavailableError(
      'DATABASE_CONNECTION_FAILED',
      `MongoDB connection failed: ${msg}`,
    );
  }

  return cached!.conn;
}

/**
 * Enforce persistent MongoDB in production and default configurations.
 * Falls back to demo mode ONLY in non-production when ALLOW_DEMO_MODE=true.
 */
export async function requireStorageMode(): Promise<StorageMode> {
  if (isMongoConfigured()) {
    await connectToDatabase();
    return 'mongodb';
  }

  if (isDemoModeEnabled()) {
    return 'demo';
  }

  throw new DatabaseUnavailableError(
    'DATABASE_NOT_CONFIGURED',
    'MongoDB database is not configured. Please add MONGODB_URI to apps/web/.env.local before using database features.',
  );
}

/**
 * Convert route errors (including 503 database availability errors) into consistent API responses.
 */
export function toApiErrorResponse(err: unknown, fallbackMessage: string) {
  if (err instanceof DatabaseUnavailableError) {
    return NextResponse.json(
      {
        success: false,
        data: null,
        error: {
          code: err.code,
          message: err.message,
        },
      },
      { status: err.statusCode },
    );
  }

  const message = err instanceof Error ? err.message : fallbackMessage;
  return NextResponse.json(
    {
      success: false,
      data: null,
      error: {
        code: 'SERVER_ERROR',
        message,
      },
    },
    { status: 500 },
  );
}
