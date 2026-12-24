"use client";
import Link from 'next/link';
import { logout } from '@/app/login/actions';

export default function Sidebar({ role }) {
  const links = {
    student: [
      { name: 'Dashboard', href: '/dashboard/student' },
      { name: 'Mentors', href: '/dashboard/student/mentors' },
      { name: 'Jobs', href: '/dashboard/student/jobs' },
      { name: 'My Requests', href: '/dashboard/student/requests' },
    ],
    alumni: [
      { name: 'Dashboard', href: '/dashboard/alumni' },
      { name: 'My Network', href: '/dashboard/alumni/network' },
      { name: 'Post Job', href: '/dashboard/alumni/jobs/new' },
    ],
    faculty: [
      { name: 'Dashboard', href: '/dashboard/alumni' },
      { name: 'My Network', href: '/dashboard/alumni/network' },
      { name: 'Post Job', href: '/dashboard/alumni/jobs/new' },
    ],
    admin: [
      { name: 'Overview', href: '/dashboard/admin' },
      { name: 'Verifications', href: '/dashboard/admin/verifications' },
      { name: 'Users', href: '/dashboard/admin/users' },
      { name: 'Jobs', href: '/dashboard/admin/jobs' },
    ]
  };

  const navLinks = links[role] || [];

  return (
    <aside style={{
      width: '260px',
      background: 'var(--surface)',
      borderRight: '1px solid var(--border)',
      padding: '2rem 1rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '0.5rem',
      height: '100vh',
      position: 'sticky',
      top: 0
    }}>
      <div style={{ padding: '0 1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Link href="/" className="flex items-center gap-2">
           <div className="avatar" style={{ width: '32px', height: '32px', background: 'var(--primary)', color: 'white', fontSize: '0.875rem' }}>
              SV
           </div>
           <span style={{ fontWeight: 600, color: 'var(--foreground)' }}>Alumni Platform</span>
        </Link>
      </div>
      
      <div className="text-xs font-medium text-muted" style={{ padding: '0 1rem', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {role} Menu
      </div>
      
      {navLinks.map(link => (
        <Link key={link.name} href={link.href} style={{
          padding: '0.625rem 1rem',
          borderRadius: 'var(--radius)',
          fontWeight: 500,
          display: 'block',
          color: 'var(--text-muted)',
          transition: 'all 0.2s',
          fontSize: '0.9rem'
        }}
        onMouseOver={(e) => {
          e.target.style.background = 'var(--surface-hover)';
          e.target.style.color = 'var(--foreground)';
        }}
        onMouseOut={(e) => {
          e.target.style.background = 'transparent';
          e.target.style.color = 'var(--text-muted)';
        }}>
          {link.name}
        </Link>
      ))}
      
      <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
        <form action={logout}>
          <button style={{
              width: '100%',
              textAlign: 'left',
              padding: '0.625rem 1rem',
              borderRadius: 'var(--radius)',
              fontWeight: 500,
              display: 'block',
              color: 'var(--text-muted)',
              transition: 'all 0.2s',
              fontSize: '0.9rem',
              border: 'none',
              background: 'transparent',
              cursor: 'pointer'
            }}
            onMouseOver={(e) => {
              e.target.style.background = 'var(--surface-hover)';
              e.target.style.color = 'var(--foreground)';
            }}
            onMouseOut={(e) => {
              e.target.style.background = 'transparent';
              e.target.style.color = 'var(--text-muted)';
            }}>
              Logout
          </button>
        </form>
      </div>
    </aside>
  );
}
