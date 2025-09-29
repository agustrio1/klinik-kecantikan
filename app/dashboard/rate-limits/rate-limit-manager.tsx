'use client';

import { useState } from 'react';
import { resetRateLimit } from '@/actions/auth-actions';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

interface RateLimitManagerProps {
  identifier: string;
}

export default function RateLimitManager({ identifier }: RateLimitManagerProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleReset = async () => {
    if (!confirm(`Reset rate limit untuk identifier:\n${identifier}?`)) {
      return;
    }

    setIsLoading(true);
    setMessage(null);

    try {
      const result = await resetRateLimit(identifier);
      
      if (result.success) {
        setMessage('✓ Rate limit berhasil direset');
        router.refresh();
        
        setTimeout(() => {
          setMessage(null);
        }, 3000);
      } else {
        setMessage('✗ ' + result.message);
      }
    } catch (error) {
      setMessage('✗ Terjadi kesalahan');
      console.error('Reset rate limit error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        onClick={handleReset}
        disabled={isLoading}
        size="sm"
        variant="outline"
        className="text-xs"
      >
        {isLoading ? 'Resetting...' : 'Reset Limit'}
      </Button>
      {message && (
        <span className={`text-xs ${message.startsWith('✓') ? 'text-green-600' : 'text-red-600'}`}>
          {message}
        </span>
      )}
    </div>
  );
}