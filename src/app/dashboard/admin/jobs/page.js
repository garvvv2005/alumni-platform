import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

export default async function AdminJobsPage() {
  const supabase = await createClient()
  const { data: jobs, error } = await supabase
    .from('jobs')
    .select('id,title,company,description,location,job_type,application_deadline,is_demo,created_at')
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(100)

  return (
    <div>
      <p className="text-sm text-muted" style={{ marginBottom: '0.4rem' }}><Link href="/dashboard/admin">Admin overview</Link> / Jobs</p>
      <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Active job board</h1>
      <p className="text-muted" style={{ marginBottom: '1.5rem' }}>These opportunities are currently visible to students.</p>

      {error && <div className="auth-error" role="alert">Job listings could not be loaded. Confirm <code>schema_student_features.sql</code> is set up in Supabase.</div>}
      {!error && !jobs?.length && <div className="card card-body text-muted">There are no active job listings.</div>}
      {!error && !!jobs?.length && (
        <div className="flex flex-col gap-4">
          {jobs.map((job) => (
            <article className="card card-body" key={job.id}>
              <div className="flex items-center justify-between" style={{ gap: '1rem', flexWrap: 'wrap' }}>
                <div>
                  <h2 style={{ fontSize: '1.15rem', marginBottom: '0.25rem' }}>{job.title}</h2>
                  <p className="text-muted">{job.company}{job.location ? ` · ${job.location}` : ''}</p>
                </div>
                <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
                  <span className="badge badge-green">Active</span>
                  {job.is_demo && <span className="badge">Sample listing</span>}
                </div>
              </div>
              <p style={{ marginTop: '0.75rem' }}>{job.description}</p>
              <p className="text-sm text-muted" style={{ marginTop: '0.5rem' }}>
                {job.job_type.replaceAll('_', ' ')}{job.application_deadline ? ` · Apply by ${new Date(`${job.application_deadline}T00:00:00`).toLocaleDateString()}` : ''}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
