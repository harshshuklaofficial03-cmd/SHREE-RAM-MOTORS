import { Wrench, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8F9FB] p-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-[#1B2A4A] flex items-center justify-center text-[#E8701A] shadow-lg mb-6">
        <Wrench className="w-8 h-8" />
      </div>
      <h1 className="text-4xl font-black text-[#1B2A4A] tracking-tight">404 — Page Not Found</h1>
      <p className="text-sm text-slate-500 max-w-md mt-2 mb-8">
        The page you are looking for does not exist or may have been moved. Return to the homepage
        or explore our workshop services.
      </p>
      <div className="flex gap-4">
        <Button href="/" variant="accent">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Button>
        <Button href="/services" variant="outline">
          Browse Services
        </Button>
      </div>
    </div>
  );
}
