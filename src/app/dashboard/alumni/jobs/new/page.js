import Link from 'next/link'
import { createJobPost } from '@/app/actions/alumni-actions'

export default async function NewJobPostPage({ searchParams }) {
  const params = await searchParams

  return (
    <div style={{ maxWidth: '760px' }}>
      <p className="text-sm text-muted" style={{ marginBottom: '0.4rem' }}><Link href="/dashboard/alumni">Alumni dashboard</Link> / Post job</p>
      <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Post an opportunity</h1>
      <p className="text-muted" style={{ marginBottom: '1.5rem' }}>Share an internship or job with current students. Posted opportunities appear in the student job board.</p>

      {params?.posted === '1' && <div className="auth-success" role="status">Your opportunity is now listed for students.</div>}
      {params?.error && <div className="auth-error" role="alert">{params.error}</div>}

      <form action={createJobPost} className="card card-body" style={{ display: 'grid', gap: '1rem' }}>
        <label className="auth-label">Job title<input className="auth-input" name="title" required maxLength={120} placeholder="Software Engineering Intern" /></label>
        <label className="auth-label">Company or organization<input className="auth-input" name="company" required maxLength={120} placeholder="Organization name" /></label>
        <label className="auth-label">Opportunity type
          <select className="auth-input" name="job_type" required defaultValue="INTERNSHIP">
            <option value="INTERNSHIP">Internship</option>
            <option value="FULL_TIME">Full time</option>
            <option value="PART_TIME">Part time</option>
            <option value="CONTRACT">Contract</option>
          </select>
        </label>
        <label className="auth-label">Location<input className="auth-input" name="location" maxLength={160} placeholder="Indore, Remote, or Hybrid" /></label>
        <label className="auth-label">Description<textarea className="auth-input" name="description" required minLength={30} maxLength={4000} rows={6} placeholder="Describe the work, qualifications, and how to apply." style={{ resize: 'vertical' }} /></label>
        <label className="auth-label">Skills, separated by commas<input className="auth-input" name="required_skills" maxLength={1000} placeholder="JavaScript, SQL, Communication" /></label>
        <label className="auth-label">Application deadline<input className="auth-input" name="application_deadline" type="date" /></label>
        <button className="btn btn-primary" type="submit" style={{ justifySelf: 'start' }}>Publish opportunity</button>
      </form>
    </div>
  )
}
