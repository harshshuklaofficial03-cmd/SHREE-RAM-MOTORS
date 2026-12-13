import { NextResponse } from 'next/server';
import {
  connectToDatabase,
  hasUriPlaceholder,
  isDemoModeEnabled,
  isMongoConfigured,
} from '@/lib/db/mongodb';

export const dynamic = 'force-dynamic';

export async function GET() {
  const startedAt = Date.now();
  const configured = isMongoConfigured();
  const demoMode = isDemoModeEnabled();
  const rawUri = process.env.MONGODB_URI?.trim() || '';

  if (!configured) {
    if (demoMode) {
      return NextResponse.json({
        status: 'demo_mode',
        database: 'demo',
        connected: false,
        demoMode: true,
        latencyMs: Date.now() - startedAt,
        message: 'Running in explicit non-production development demo mode (ALLOW_DEMO_MODE=true).',
        timestamp: new Date().toISOString(),
      });
    }

    const message = hasUriPlaceholder(rawUri)
      ? 'MONGODB_URI contains an unreplaced <db_password> placeholder.'
      : 'MONGODB_URI is not configured in environment variables.';

    return NextResponse.json(
      {
        status: 'not_configured',
        database: 'mongodb',
        connected: false,
        demoMode: false,
        latencyMs: Date.now() - startedAt,
        message,
        timestamp: new Date().toISOString(),
      },
      { status: 503 },
    );
  }

  try {
    const conn = await connectToDatabase();
    const readyState = conn.connection.readyState;
    const isConnected = readyState === 1;

    if (isConnected && conn.connection.db) {
      await conn.connection.db.admin().ping();
    }

    return NextResponse.json(
      {
        status: isConnected ? 'healthy' : 'connecting',
        database: 'mongodb',
        connected: isConnected,
        demoMode: false,
        readyState,
        latencyMs: Date.now() - startedAt,
        timestamp: new Date().toISOString(),
      },
      { status: isConnected ? 200 : 503 },
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Database connection error';
    return NextResponse.json(
      {
        status: 'error',
        database: 'mongodb',
        connected: false,
        demoMode: false,
        latencyMs: Date.now() - startedAt,
        error: message,
        timestamp: new Date().toISOString(),
      },
      { status: 503 },
    );
  }
}
