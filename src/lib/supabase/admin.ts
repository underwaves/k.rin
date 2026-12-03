import { createClient } from '@supabase/supabase-js';
import { isSupabaseConfigured } from './client';

export function createAdminSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (
    !isSupabaseConfigured() ||
    !url ||
    !serviceKey ||
    serviceKey.includes('your-supabase-service-role-key')
  ) {
    return null;
  }
  return createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
