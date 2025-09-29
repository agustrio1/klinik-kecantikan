'use client';

import { logoutAction } from '@/actions/auth-actions';
import { Button } from '@/components/ui/button';
import { useSidebar } from '@/components/ui/sidebar';
import { useActionState } from 'react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export function DashboardHeader({ user }: { user: User }) {
  const router = useRouter();
  const { setOpen } = useSidebar();
  const [state, formAction, isPending] = useActionState(logoutAction, null);

  useEffect(() => {
    if (state?.success) {
      router.push('/login');
      router.refresh();
    }
  }, [state, router]);

  return (
    <header className="sticky top-0 bg-white border-b border-gray-200 px-4 lg:px-6 py-4 z-30">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setOpen(true)}
            className="p-3 -m-2 hover:bg-gray-100 rounded-md lg:hidden touch-manipulation"
            type="button"
            aria-label="Open menu"
          >
            <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <div>
            <h2 className="text-xl lg:text-2xl font-bold text-gray-800">Dashboard</h2>
            <p className="text-xs lg:text-sm text-gray-600 hidden sm:block">
              Welcome back, {user.name}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 lg:space-x-4">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-gray-800">{user.name}</p>
            <p className="text-xs text-gray-500 capitalize">{user.role}</p>
          </div>
          
          <form action={formAction}>
            <Button
              type="submit"
              variant="outline"
              disabled={isPending}
              className="text-sm"
            >
              {isPending ? 'Loading...' : 'Logout'}
            </Button>
          </form>
        </div>
      </div>
    </header>
  );
}