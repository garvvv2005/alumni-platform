import Link from 'next/link'
import { updateAlumniVerification } from '@/app/actions/admin-actions'
import { createClient } from '@/lib/supabase/server'

const STATUS_LABELS = {
  PENDING: 'Pending review',
  VERIFIED: 'Verified',
  REJECTED: 'Needs follow-up',
}

export default async function AlumniVerificationsPage({ searchParams }) {
  const params = await searchParams
  const supabase = await createClient()
  const { data: profiles, error } = await supabase
    .from('profiles')
    .select('id,full_name,email,department,graduation_year,current_company,job_title,verification_status,created_at')
    .eq('role', 'ALUMNI')
    .order('verification_status', { ascending: true })
    .order('created_at', { ascending: true })
    .limit(200)

  const missingMigration = error?.message?.includes('verification_status')

  return (
    <div>
      <p className="text-sm text-muted" style={{ marginBottom: '0.4rem' }}><Link href="/dashboard/admin">Admin overview</Link> / Verifications</p>
      <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Alumni verification</h1>
      <p className="text-muted" style={{ marginBottom: '1.5rem' }}>Review alumni accounts against institutional records, then update their review status.</p>

      {params?.updated === '1' && <div className="auth-success" role="status">The alumni review status was updated.</div>}
      {params?.error && <div className="auth-error" role="alert">{params.error}</div>}
      {missingMigration && <div className="auth-error" role="alert">Run <code>schema_admin_dashboard.sql</code> in your Supabase SQL Editor to add alumni review status.</div>}
      {error && !missingMigration && <div className="auth-error" role="alert">The alumni review queue could not be loaded. Check the Supabase profile table and administrator access.</div>}

      {!error && !profiles?.length && <div className="card card-body text-muted">There are no registered alumni accounts to review.</div>}
      {!error && !!profiles?.length && (
        <div className="flex flex-col gap-4">
          {profiles.map((profile) => (
            <article className="card card-body" key={profile.id}>
              <div className="flex items-center justify-between" style={{ gap: '1rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.15rem', marginBottom: '0.2rem' }}>{profile.full_name}</h2>
                  <p className="text-sm text-muted">{profile.email}</p>
                </div>
                <span className={`badge ${profile.verification_status === 'VERIFIED' ? 'badge-green' : ''}`}>{STATUS_LABELS[profile.verification_status] || profile.verification_status}</span>
              </div>
              <p className="text-sm text-muted">
                {[profile.department, profile.graduation_year && `Class of ${profile.graduation_year}`, profile.job_title, profile.current_company].filter(Boolean).join(' · ') || 'No education or employment details added yet.'}
              </p>
              {profile.verification_status === 'PENDING' ? (
                <div className="flex gap-2" style={{ marginTop: '1rem', flexWrap: 'wrap' }}>
                  <form action={updateAlumniVerification}>
                    <input type="hidden" name="profile_id" value={profile.id} />
                    <button className="btn btn-primary text-sm" type="submit" name="status" value="VERIFIED">Mark verified</button>
                  </form>
                  <form action={updateAlumniVerification}>
                    <input type="hidden" name="profile_id" value={profile.id} />
                    <button className="btn btn-secondary text-sm" type="submit" name="status" value="REJECTED">Needs follow-up</button>
                  </form>
                </div>
              ) : (
                <form action={updateAlumniVerification} style={{ marginTop: '1rem' }}>
                  <input type="hidden" name="profile_id" value={profile.id} />
                  <button className="btn btn-secondary text-sm" type="submit" name="status" value="PENDING">Return to pending</button>
                </form>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
