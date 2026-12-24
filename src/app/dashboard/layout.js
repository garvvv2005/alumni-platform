import Sidebar from '@/components/Sidebar';
import { createClient } from '@/lib/supabase/server';
import { normalizeRole } from '@/lib/roles';

export default async function DashboardLayout({ children }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return children;

  // Fetch role from profiles table
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  const role = normalizeRole(profile?.role)?.toLowerCase();

  // The role-specific child layout performs the access check and sends
  // unauthenticated or unprovisioned users to the correct sign-in route.
  if (!role) return children;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--background)' }}>
      <Sidebar role={role} />
      <main style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          {children}
        </div>
      </main>
    </div>
  );
}
