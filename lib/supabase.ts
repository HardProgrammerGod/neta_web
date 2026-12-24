import 'server-only';
import { createClient } from '@supabase/supabase-js';

// Ключ service_role дає повний доступ до БД: використовується лише на сервері,
// а всі запити нижче фільтруються за id із підписаної сесії.
export const db = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  auth: { persistSession: false },
});
