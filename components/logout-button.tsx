'use client';

import { useActionState } from 'react';
import { logoutAction } from '@/actions/auth-actions';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export function LogoutButton({ className }: { className?: string }) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(logoutAction, null);

  useEffect(() => {
    if (state?.success) {
      router.push('/login');
      router.refresh();
    }
  }, [state, router]);

  return (
    <form action={formAction}>
      <Button 
        type="submit" 
        variant="outline"
        disabled={isPending}
        className={className}
      >
        {isPending ? 'Loading...' : 'Logout'}
      </Button>
    </form>
  );
}