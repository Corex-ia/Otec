import { createBrowserClient } from '@supabase/ssr';

// Browser-side Supabase client using @supabase/ssr so the session is stored
// in cookies — readable by the middleware on the server side.
export const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export function createClient() {
  return supabase;
}
