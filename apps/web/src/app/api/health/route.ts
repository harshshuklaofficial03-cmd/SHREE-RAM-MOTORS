import { NextResponse } from 'next/server';
import { connectToDatabase, isMongoConfigured } from '@/lib/db/mongodb';

export async function GET() {
  const configured = isMongoConfigured();

  if (!configured) {
    return NextResponse.json({
      status: 'pending_configuration',
      database: 'mongodb',
      connected: false,
      message: 'MONGODB_URI is not set in environment. Running in mock/demo mode.',
      timestamp: new Date().toISOString(),
    });
  }

  try {
    const conn = await connectToDatabase();
    const readyState = conn.connection.readyState;
    const isConnected = readyState === 1;

    return NextResponse.json({
      status: isConnected ? 'healthy' : 'connecting',
      database: 'mongodb',
      connected: isConnected,
      readyState,
      timestamp: new Date().toISOString(),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Database connection error';
    return NextResponse.json(
      {
        status: 'error',
        database: 'mongodb',
        connected: false,
        error: message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}
