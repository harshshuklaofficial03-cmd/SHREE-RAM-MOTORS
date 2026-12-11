'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  UserCheck,
  Lock,
  Mail,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { WORKSHOP_CONFIG } from '@/lib/config';

export function DashboardLoginForm({ isDemoMode }: { isDemoMode: boolean }) {
  const [email, setEmail] = useState(isDemoMode ? 'owner@shreerammotors.in' : '');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const selectDemoRole = (role: 'OWNER' | 'SUPERVISOR') => {
    setErrorMsg('');
    if (role === 'OWNER') {
      setEmail('owner@shreerammotors.in');
    } else {
      setEmail('supervisor@shreerammotors.in');
    }
    setPassword('Password@123');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        setErrorMsg(
          data.error?.message || 'Invalid credentials. Please verify your email and password.',
        );
        setIsLoading(false);
        return;
      }

      // Full page navigation so Server Components and Middleware read the fresh HttpOnly cookie immediately
      window.location.href = '/dashboard';
    } catch {
      setErrorMsg('Unable to reach authentication server. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F172A] flex flex-col justify-center items-center px-4 py-8">
      <div className="w-full max-w-md space-y-5">
        <div className="flex items-center justify-between text-xs text-[#94A3B8]">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to {WORKSHOP_CONFIG.name}
          </Link>
          <span>Shantipuram, Prayagraj</span>
        </div>

        <Card className="border-[#1E293B] bg-white shadow-xl">
          <CardHeader className="border-b border-[#E2E8F0] pb-4">
            <div className="text-[11px] font-bold uppercase tracking-widest text-[#EA580C]">
              Workshop Staff Portal
            </div>
            <CardTitle className="text-xl text-[#0F172A] mt-1">
              Sign in to Shree Ram Motors
            </CardTitle>
            <CardDescription>
              Server-verified authentication for Admin (Business Owner) and Manager (Workshop
              Supervisor). Mechanics are managed internally and do not log in.
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-5 space-y-4">
            {isDemoMode && (
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-2">
                  Development Demo Account Profiles
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => selectDemoRole('OWNER')}
                    className={`flex flex-col items-start gap-1 rounded-md border p-3 text-left transition-colors ${
                      email === 'owner@shreerammotors.in'
                        ? 'border-[#EA580C] bg-orange-50/70 text-[#0F172A]'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                      Admin (Owner)
                    </div>
                    <span className="text-[11px] text-[#64748B]">
                      Full finance, P&amp;L, settings &amp; permissions
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => selectDemoRole('SUPERVISOR')}
                    className={`flex flex-col items-start gap-1 rounded-md border p-3 text-left transition-colors ${
                      email === 'supervisor@shreerammotors.in'
                        ? 'border-[#0F172A] bg-slate-100 text-[#0F172A]'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
                      <UserCheck className="w-3.5 h-3.5 text-[#0F172A]" aria-hidden="true" />
                      Manager (Ops)
                    </div>
                    <span className="text-[11px] text-[#64748B]">
                      Floor ops, job cards, parts issue &amp; billing
                    </span>
                  </button>
                </div>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-800"
              >
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label htmlFor="login-email">Staff Email Address</Label>
                <div className="relative mt-1">
                  <Mail
                    className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <Input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@shreerammotors.in"
                    className="pl-9"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="login-password">Password</Label>
                <div className="relative mt-1">
                  <Lock
                    className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <Input
                    id="login-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter staff password"
                    className="pl-9"
                  />
                </div>
              </div>

              <Button
                type="submit"
                variant="accent"
                size="lg"
                isLoading={isLoading}
                className="w-full"
              >
                Sign In to Dashboard
              </Button>
            </form>

            {isDemoMode && (
              <div className="rounded-md bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2.5 text-[11px] text-[#64748B]">
                Development Demo Mode password:{' '}
                <code className="font-mono font-semibold text-[#0F172A]">Password@123</code>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
