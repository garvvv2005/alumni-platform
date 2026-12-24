import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

export default async function StudentJobsPage({ searchParams }) {
  const params = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const [jobsResult, applicationsResult] = await Promise.all([
    supabase.from('jobs')
      .select('id,title,company,description,location,job_type,required_skills,application_deadline,is_demo')
      .eq('is_active', true)
      .order('created_at', { ascending: false }),
    supabase.from('job_applications').select('job_id,status').eq('student_user_id', user.id),
  ])
  const jobs = jobsResult.data || []
  const applications = new Map((applicationsResult.data || []).map((application) => [application.job_id, application.status]))

  return (
    <div>
      <p className="text-sm text-muted" style={{ marginBottom: '0.25rem' }}><Link href="/dashboard/student">Student Hub</Link> / Jobs</p>
      <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Jobs and internships</h1>
      <p className="text-muted" style={{ marginBottom: '1.5rem' }}>Browse current opportunities and apply with a short note.</p>

      {params?.applied === '1' && <div className="auth-success" role="status">Your application has been submitted.</div>}
      {params?.applied === 'already' && <div className="auth-success" role="status">You already applied for that opportunity.</div>}
      {params?.error && <div className="auth-error" role="alert">{params.error}</div>}
      {(jobsResult.error || applicationsResult.error) && (
        <div className="auth-error" role="alert">Job data is not set up yet. Run <code>schema_student_features.sql</code> in your Supabase SQL Editor.</div>
      )}

      {jobs.length ? (
        <div className="flex flex-col gap-4">
          {jobs.map((job) => (
            <article key={job.id} className="card card-body">
              <div className="flex items-center justify-between" style={{ gap: '1rem', flexWrap: 'wrap' }}>
                <div>
                  <div className="flex items-center gap-2" style={{ flexWrap: 'wrap', marginBottom: '0.35rem' }}>
                    <h2 style={{ fontSize: '1.25rem' }}>{job.title}</h2>
                    <span className="badge">{job.job_type.replaceAll('_', ' ')}</span>
                    {job.is_demo && <span className="badge">Sample opportunity</span>}
                  </div>
                  <p className="font-medium">{job.company}{job.location ? ` · ${job.location}` : ''}</p>
                  {job.application_deadline && (
                    <p className="text-sm text-muted" style={{ marginTop: '0.25rem' }}>
                      Apply by {new Date(`${job.application_deadline}T00:00:00`).toLocaleDateString()}
                    </p>
                  )}
                </div>
                {applications.has(job.id) ? (
                  <span className="badge badge-green">Applied</span>
                ) : (
                  <Link href={`/dashboard/student/jobs/${job.id}/apply`} className="btn btn-primary">Apply</Link>
                )}
              </div>
              <p className="text-muted" style={{ margin: '1rem 0' }}>{job.description}</p>
              {job.required_skills?.length > 0 && (
                <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
                  {job.required_skills.map((skill) => <span className="badge" key={skill}>{skill}</span>)}
                </div>
              )}
            </article>
          ))}
        </div>
      ) : !jobsResult.error ? (
        <div className="card card-body text-muted">There are no active opportunities right now.</div>
      ) : null}
    </div>
  )
}
