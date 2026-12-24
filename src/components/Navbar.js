import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/server';
import { logout } from '@/app/login/actions';
import { getDashboardPath } from '@/lib/roles';

export default async function Navbar() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let dashboardHref = '/login';
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();
    dashboardHref = getDashboardPath(profile?.role) || '/login';
  }

  return (
    <header style={{
      background: 'var(--surface)',
      borderBottom: '1px solid var(--border)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      padding: '0',
      height: '72px',
      display: 'flex',
      alignItems: 'center'
    }}>
      <div className="container flex justify-between items-center">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-4">
            <Image src="/logo.png" alt="University Logo" width={100} height={36} style={{ height: '36px', width: 'auto', display: 'block' }} />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--foreground)', lineHeight: 1.2 }}>
                SVVV University
              </span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500 }}>Alumni Platform</span>
            </div>
          </Link>
        </div>
        <nav className="flex items-center gap-8 text-sm font-medium desktop-nav">
          <Link href="/" style={{ color: 'var(--text-muted)' }}>Platform</Link>
          <Link href="/#alumni-network" style={{ color: 'var(--text-muted)' }}>Alumni</Link>
          <Link href="/#mentorship" style={{ color: 'var(--text-muted)' }}>Mentorship</Link>
          <Link href="/#platform-impact" style={{ color: 'var(--text-muted)' }}>Opportunities</Link>
        </nav>
        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Link href={dashboardHref} className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>Dashboard</Link>
              <form action={logout}>
                <button type="submit" style={{ fontSize: '0.95rem', fontWeight: 500, color: 'var(--text-muted)', background: 'transparent', border: 'none', cursor: 'pointer' }}>Sign Out</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" style={{ fontSize: '0.95rem', fontWeight: 500, color: 'var(--foreground)' }}>Sign In</Link>
              <Link href="/signup" className="btn btn-primary">Get Started</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
