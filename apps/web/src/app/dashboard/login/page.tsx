'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useRole, UserRole } from '@/components/dashboard/role-context';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';

export default function DashboardLoginPage() {
  const router = useRouter();
  const { setRole } = useRole();

  const [selectedRole, setSelectedRole] = React.useState<UserRole>('OWNER');
  const [email, setEmail] = React.useState('owner@shreerammotors.in');
  const [password, setPassword] = React.useState('Password@123');
  const [showPassword, setShowPassword] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setEmail(role === 'OWNER' ? 'owner@shreerammotors.in' : 'supervisor@shreerammotors.in');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const json = await res.json();

      if (res.ok && json.success && json.data?.role) {
        setRole(json.data.role as UserRole);
        setIsLoading(false);
        router.push('/dashboard');
        return;
      }

      if (json?.error?.code === 'DB_PENDING') {
        setRole(selectedRole);
        setIsLoading(false);
        router.push('/dashboard');
        return;
      }

      setError(json?.error?.message || 'Invalid credentials.');
      setIsLoading(false);
    } catch {
      // Fallback to demo mode if offline
      setRole(selectedRole);
      setIsLoading(false);
      router.push('/dashboard');
    }
  };

  return (
    <main className="w-full max-w-md px-4 py-8">
      <div className="mb-6 text-center space-y-2">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <span className="w-8 h-8 rounded bg-[#0F172A] text-white font-heading font-extrabold text-xs tracking-tight flex items-center justify-center border-b-2 border-[#EA580C]">
            SRM
          </span>
          <span className="font-heading text-lg font-extrabold tracking-tight text-[#0F172A]">
            Shree Ram Motors
          </span>
        </Link>
        <h1 className="font-heading text-xl font-bold text-[#0F172A]">Workshop Staff Sign In</h1>
        <p className="text-xs text-[#64748B]">
          Authorized access for Workshop Owner and Floor Supervisor only.
        </p>
      </div>

      <div className="rounded-lg border border-[#E2E8F0] bg-white p-6 space-y-5 shadow-sm">
        <div>
          <span className="block text-xs font-semibold text-[#1E293B] mb-2">Role Workspace</span>
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F1F5F9] rounded-md border border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => handleRoleSelect('OWNER')}
              aria-pressed={selectedRole === 'OWNER'}
              className={`min-h-[38px] px-3 text-xs font-semibold rounded transition-colors cursor-pointer ${
                selectedRole === 'OWNER'
                  ? 'bg-white text-[#0F172A] shadow-sm'
                  : 'text-[#64748B] hover:text-[#111827]'
              }`}
            >
              Owner / Admin
            </button>
            <button
              type="button"
              onClick={() => handleRoleSelect('SUPERVISOR')}
              aria-pressed={selectedRole === 'SUPERVISOR'}
              className={`min-h-[38px] px-3 text-xs font-semibold rounded transition-colors cursor-pointer ${
                selectedRole === 'SUPERVISOR'
                  ? 'bg-white text-[#0F172A] shadow-sm'
                  : 'text-[#64748B] hover:text-[#111827]'
              }`}
            >
              Supervisor / Manager
            </button>
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <Label htmlFor="login-email">Staff Email</Label>
            <Input
              id="login-email"
              name="email"
              type="email"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="login-password">Password</Label>
            <div className="relative">
              <Input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                className="pr-11"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-pressed={showPassword}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded text-[#64748B] hover:text-[#111827] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-md bg-red-50 border border-red-200 text-red-800 text-xs font-medium"
            >
              {error}
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isLoading}
            className="w-full justify-center"
          >
            Sign in as {selectedRole === 'OWNER' ? 'Owner' : 'Supervisor'}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Button>
        </form>

        <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-[#64748B]">
          <Link href="/" className="hover:text-[#0F172A] transition-colors">
            &larr; Public Website
          </Link>
          <Link href="/track" className="hover:text-[#0F172A] transition-colors">
            Customer Tracking
          </Link>
        </div>
      </div>
    </main>
  );
}
