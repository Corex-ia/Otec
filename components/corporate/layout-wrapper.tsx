'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { getProfile } from '@/lib/supabase/data';
import { useAuthStore } from '@/lib/stores/auth-store';
import { CorporateHeader } from './header';
import { CorporateFooter } from './footer';
import { MobileActionBar } from './mobile-action-bar';

const INTERNAL_ROUTES = ['/crm', '/aula-virtual', '/dashboard', '/auth'];

export function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isInternal = INTERNAL_ROUTES.some((r) => pathname.startsWith(r));
  const setSession = useAuthStore((state) => state.setSession);
  const setProfile = useAuthStore((state) => state.setProfile);
  const setLoading = useAuthStore((state) => state.setLoading);

  useEffect(() => {
    const loadProfile = async (userId: string) => {
      try {
        const profile = await getProfile(userId);
        setProfile(profile);
      } catch {
        setProfile(null);
      }
    };

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) {
        loadProfile(session.user.id).finally(() => setLoading(false));
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) {
        loadProfile(session.user.id);
      } else {
        setProfile(null);
      }
    });

    return () => listener.subscription.unsubscribe();
  }, [setSession, setProfile, setLoading]);

  if (isInternal) {
    return <>{children}</>;
  }

  return (
    <>
      <div className="site-public">
        <CorporateHeader />
        <main className="min-h-screen">{children}</main>
        <CorporateFooter />
      </div>
      <MobileActionBar />
    </>
  );
}
