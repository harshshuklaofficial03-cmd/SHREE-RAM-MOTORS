import React from 'react';
import { isDemoModeEnabled } from '@/lib/db/mongodb';
import { DashboardLoginForm } from '@/components/dashboard/login-form';

export const dynamic = 'force-dynamic';

export default function DashboardLoginPage() {
  return <DashboardLoginForm isDemoMode={isDemoModeEnabled()} />;
}
