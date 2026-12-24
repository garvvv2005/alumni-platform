import Link from 'next/link';
import StatCard from '@/components/StatCard';
import { createClient } from '@/lib/supabase/server';

export default async function AdminDashboard() {
  const supabase = await createClient();
  const [usersResult, alumniResult, pendingResult, jobsResult, pendingProfilesResult] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'ALUMNI'),
    supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'ALUMNI').eq('verification_status', 'PENDING'),
    supabase.from('jobs').select('id', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from('profiles')
      .select('id,full_name,email,department,graduation_year,current_company,job_title,created_at')
      .eq('role', 'ALUMNI')
      .eq('verification_status', 'PENDING')
      .order('created_at', { ascending: true })
      .limit(5),
  ]);
  const verificationSetupMissing = pendingResult.error || pendingProfilesResult.error;

  return (
    <div>
      <div className="flex items-center justify-between" style={{ gap: '1rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 600 }}>Admin Overview</h1>
        <Link href="/dashboard/admin/users" className="btn btn-secondary">View users</Link>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        <StatCard title="Registered users" value={usersResult.error ? '—' : String(usersResult.count ?? 0)} icon="👥" />
        <StatCard title="Alumni accounts" value={alumniResult.error ? '—' : String(alumniResult.count ?? 0)} icon="🎓" />
        <StatCard title="Pending alumni reviews" value={pendingResult.error ? '—' : String(pendingResult.count ?? 0)} icon="⏳" />
        <StatCard title="Active opportunities" value={jobsResult.error ? '—' : String(jobsResult.count ?? 0)} icon="💼" />
      </div>

      <section>
        <div className="flex items-center justify-between" style={{ gap: '1rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
          <div>
            <h2 style={{ marginBottom: '0.25rem' }}>Alumni awaiting review</h2>
            <p className="text-sm text-muted">These accounts are created from the platform signup form.</p>
          </div>
          <Link href="/dashboard/admin/verifications" className="auth-footer-link">Open review queue</Link>
        </div>

        {verificationSetupMissing ? (
          <div className="auth-error" role="alert">Run <code>schema_admin_dashboard.sql</code> in your Supabase SQL Editor to enable alumni verification.</div>
        ) : pendingProfilesResult.data?.length ? (
          <div className="card" style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '620px' }}>
              <thead>
                <tr>
                  {['Alumni', 'Department', 'Current role', 'Joined', ''].map((heading) => (
                    <th key={heading} scope="col" style={{ textAlign: 'left', padding: '0.9rem 1rem', borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '0.8rem' }}>{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pendingProfilesResult.data.map((profile) => (
                  <tr key={profile.id}>
                    <td style={{ padding: '0.9rem 1rem', borderBottom: '1px solid var(--border-light)' }}>
                      <strong>{profile.full_name}</strong><br /><span className="text-sm text-muted">{profile.email}</span>
                    </td>
                    <td style={{ padding: '0.9rem 1rem', borderBottom: '1px solid var(--border-light)' }}>{profile.department || '—'}</td>
                    <td style={{ padding: '0.9rem 1rem', borderBottom: '1px solid var(--border-light)' }}>{profile.job_title || profile.current_company || '—'}</td>
                    <td style={{ padding: '0.9rem 1rem', borderBottom: '1px solid var(--border-light)' }}>{new Date(profile.created_at).toLocaleDateString()}</td>
                    <td style={{ padding: '0.9rem 1rem', borderBottom: '1px solid var(--border-light)' }}><Link href="/dashboard/admin/verifications" className="auth-footer-link">Review</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card card-body text-muted">No alumni accounts are waiting for review.</div>
        )}
      </section>
    </div>
  );
}
