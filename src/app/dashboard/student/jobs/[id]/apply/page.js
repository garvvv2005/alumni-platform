import Link from 'next/link'
import { applyForJob } from '@/app/actions/student-actions'
import { createClient } from '@/lib/supabase/server'

export default async function ApplyForJobPage({ params, searchParams }) {
  const { id } = await params
  const query = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: job, error } = await supabase
    .from('jobs')
    .select('id,title,company,description,location,job_type,required_skills,is_demo')
    .eq('id', id)
    .eq('is_active', true)
    .maybeSingle()

  if (!job) {
    return (
      <div className="card card-body">
        <h1 style={{ marginBottom: '0.5rem' }}>Opportunity unavailable</h1>
        <p className="text-muted" style={{ marginBottom: '1rem' }}>{error ? 'Job data is not set up yet. Run schema_student_features.sql in Supabase.' : 'This opportunity is no longer active.'}</p>
        <Link href="/dashboard/student/jobs" className="auth-footer-link">Back to jobs</Link>
      </div>
    )
  }

  const { data: existingApplication } = await supabase
    .from('job_applications')
    .select('id,status')
    .eq('job_id', job.id)
    .eq('student_user_id', user.id)
    .maybeSingle()

  if (existingApplication) {
    return (
      <div className="card card-body" style={{ maxWidth: '720px' }}>
        <h1 style={{ marginBottom: '0.5rem' }}>Application already submitted</h1>
        <p className="text-muted" style={{ marginBottom: '1rem' }}>You have already applied for {job.title} at {job.company}.</p>
        <Link href="/dashboard/student/jobs" className="auth-footer-link">Back to jobs</Link>
      </div>
    )
  }

  return (
    <div>
      <p className="text-sm text-muted" style={{ marginBottom: '0.25rem' }}><Link href="/dashboard/student/jobs">Jobs</Link> / Apply</p>
      <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Apply for {job.title}</h1>
      <p className="text-muted" style={{ marginBottom: '1.5rem' }}>{job.company}{job.location ? ` · ${job.location}` : ''}</p>
      {job.is_demo && <div className="auth-success" style={{ maxWidth: '720px' }}>This is a sample opportunity. Your application will be saved for demonstration.</div>}
      {query?.error && <div className="auth-error" role="alert" style={{ maxWidth: '720px' }}>{query.error}</div>}
      <form action={applyForJob} className="card card-body auth-form" style={{ maxWidth: '720px' }}>
        <input type="hidden" name="job_id" value={job.id} />
        <div>
          <h2 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>{job.title}</h2>
          <p className="text-muted">{job.description}</p>
        </div>
        <label className="auth-field">
          <span className="auth-label">Why are you a good fit for this role?</span>
          <textarea className="auth-input" name="cover_note" rows="5" minLength={20} maxLength={3000} required />
        </label>
        <label className="auth-field">
          <span className="auth-label">Resume link (optional)</span>
          <input className="auth-input" name="resume_url" type="url" placeholder="https://..." />
        </label>
        <label className="flex items-center gap-2" style={{ fontSize: '0.9rem' }}>
          <input type="checkbox" name="confirm_application" value="yes" required />
          I confirm that I want to submit this application.
        </label>
        <button className="btn btn-primary" type="submit" style={{ alignSelf: 'flex-start' }}>Submit application</button>
      </form>
    </div>
  )
}
