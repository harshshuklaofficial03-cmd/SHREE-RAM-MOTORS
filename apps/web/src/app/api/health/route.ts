import { NextResponse } from 'next/server';
import {
  connectToDatabase,
  isDemoModeEnabled,
  isMongoConfigured,
} from '@/lib/db/mongodb';

export const dynamic = 'force-dynamic';

export async function GET() {
  const configured = isMongoConfigured();
  const demoMode = isDemoModeEnabled();

  if (!configured) {
    if (demoMode) {
      return NextResponse.json({
        status: 'demo_mode',
        database: 'demo',
        connected: false,
        demoMode: true,
        message: 'Running in explicit non-production development demo mode (ALLOW_DEMO_MODE=true).',
        timestamp: new Date().toISOString(),
      });
    }

    return NextResponse.json(
      {
        status: 'not_configured',
        database: 'mongodb',
        connected: false,
        demoMode: false,
        message: 'MONGODB_URI is not configured in environment variables.',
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
        error: message,
        timestamp: new Date().toISOString(),
      },
      { status: 503 },
    );
  }
}
