'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, safeAuthOperation } from '../lib/supabaseClient';

export default function HomeRedirect() {
  const router = useRouter();

  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data } = await safeAuthOperation(() => supabase.auth.getSession());

        if (data.session) {
          router.push('/dashboard/default'); // logged-in users
        } else {
          router.push('/login'); // redirect to your AuthPage (keep UI styling)
        }
      } catch (error) {
        console.error('Session check error:', error);
        // If there's an error, redirect to login as fallback
        router.push('/login');
      }
    };

    checkSession();
  }, [router]);

  return <p>Redirecting...</p>;
}


