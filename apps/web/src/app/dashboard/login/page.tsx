'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useRole, UserRole } from '@/components/dashboard/role-context';
import { Wrench, ArrowRight, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

export default function DashboardLoginPage() {
  const router = useRouter();
  const { setRole } = useRole();

  const [selectedRole, setSelectedRole] = React.useState<UserRole>('OWNER');
  const [email, setEmail] = React.useState('owner@shreerammotors.in');
  const [password, setPassword] = React.useState('••••••••••••');
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    if (role === 'OWNER') {
      setEmail('owner@shreerammotors.in');
    } else {
      setEmail('supervisor@shreerammotors.in');
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    // Set active role into context and localStorage immediately
    setRole(selectedRole);
    setIsLoading(false);
    router.push('/dashboard');
  };

  return (
    <div className="w-full max-w-md p-4 animate-fade-in">
      {/* Brand logo & title */}
      <div className="text-center mb-8">
        <div className="w-14 h-14 rounded-2xl bg-[#1B2A4A] flex items-center justify-center text-[#E8701A] mx-auto shadow-lg border border-slate-700 mb-4">
          <Wrench className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-black text-[#1B2A4A] tracking-tight">
          SHREE RAM <span className="text-[#E8701A]">MOTORS</span>
        </h1>
        <p className="text-xs text-slate-500 mt-1 font-medium">
          Management & Workshop Operations Portal
        </p>
      </div>

      <Card className="p-6 sm:p-8 border-slate-200 shadow-xl bg-white">
        {/* Role Selection Tabs */}
        <div className="mb-6">
          <Label>Select Login Role</Label>
          <div className="grid grid-cols-2 gap-2 mt-1.5 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => handleRoleSelect('OWNER')}
              className={`py-2 px-3 text-xs font-semibold rounded-md transition-all ${
                selectedRole === 'OWNER'
                  ? 'bg-white text-[#1B2A4A] shadow-sm font-bold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Owner / Admin
            </button>
            <button
              type="button"
              onClick={() => handleRoleSelect('SUPERVISOR')}
              className={`py-2 px-3 text-xs font-semibold rounded-md transition-all ${
                selectedRole === 'SUPERVISOR'
                  ? 'bg-white text-[#1B2A4A] shadow-sm font-bold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Manager / Supervisor
            </button>
          </div>
        </div>

        {/* Backend status note */}
        <div className="p-3 mb-6 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
          <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-[11px] leading-relaxed">
            <strong className="block font-semibold">Demo UI Mode Active</strong>
            MongoDB backend connection is pending configuration. You can sign in immediately using the
            pre-filled demo role credentials below.
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <Label htmlFor="login-email">Staff Email Address</Label>
            <div className="relative">
              <Input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="staff@shreerammotors.in"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <Label htmlFor="login-password">Password</Label>
              <span className="text-[11px] text-slate-400">Demo enabled</span>
            </div>
            <Input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-600 text-xs">
              {error}
            </div>
          )}

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              className="w-full justify-center text-sm font-semibold"
            >
              Access Dashboard as {selectedRole === 'OWNER' ? 'Owner' : 'Supervisor'}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
          <Link href="/" className="hover:text-slate-700 transition-colors">
            ← Back to Public Website
          </Link>
          <span>v0.1.0</span>
        </div>
      </Card>
    </div>
  );
}
