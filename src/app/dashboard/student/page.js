import Link from 'next/link'
import ProfileCard from '@/components/ProfileCard'
import { createClient } from '@/lib/supabase/server'
import { getAlumniDirectory, getMentorMatch } from '@/lib/alumni'

function Notice({ children }) {
  return <p className="card card-body text-muted" style={{ marginBottom: '1rem' }}>{children}</p>
}

export default async function StudentDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const [mentorResult, jobsResult, studentResult] = await Promise.all([
    getAlumniDirectory(supabase, { mentorsOnly: true }),
    supabase.from('jobs')
      .select('id,title,company,description,location,job_type,required_skills,application_deadline,is_demo')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(3),
    supabase.from('profiles').select('full_name,department,skills,interests').eq('id', user.id).maybeSingle(),
  ])

  const student = studentResult.data
  const mentors = mentorResult.alumni
    .map((mentor) => ({ ...mentor, match: getMentorMatch(mentor, student) }))
    .sort((a, b) => b.match.score - a.match.score)
    .slice(0, 2)
  const jobs = jobsResult.data || []
  const migrationMissing = mentorResult.error || jobsResult.error
  const studentName = student?.full_name?.split(' ')[0]

  return (
    <div>
      <h1 style={{ marginBottom: '2rem', fontSize: '2rem', fontWeight: 600 }}>
        {studentName ? `Welcome, ${studentName}` : 'Student Hub'}
      </h1>

      {migrationMissing && (
        <Notice>Mentor and job data is not set up yet. Run <code>schema_student_features.sql</code> in your Supabase SQL Editor.</Notice>
      )}

      <section style={{ marginBottom: '3rem' }}>
        <div className="card card-body">
          <h2 style={{ margin: '0 0 0.5rem 0', fontSize: '1.25rem' }}>Build your professional network</h2>
          <p className="text-muted" style={{ margin: 0 }}>Browse alumni mentors, send a request with your goals, and track applications from one place.</p>
        </div>
      </section>

      <section style={{ marginBottom: '3rem' }}>
        <div className="flex items-center justify-between" style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.5rem' }}>Recommended mentors</h2>
          <Link href="/dashboard/student/mentors" className="auth-footer-link">Browse all mentors</Link>
        </div>
        {mentors.length ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {mentors.map((mentor) => (
              <div key={mentor.id}>
                <ProfileCard
                  name={mentor.fullName}
                  role={mentor.title}
                  department={mentor.department}
                  company={mentor.company}
                  location={mentor.location}
                  year={mentor.admissionYear || mentor.year}
                  yearLabel={mentor.admissionYear ? 'Admitted' : 'Class of'}
                  isMentor={mentor.isMentorAvailable}
                  isDemo={mentor.isDemo}
                  demoLabel={mentor.sourceTitle ? 'Public directory sample' : 'Sample profile'}
                  connectHref={`/dashboard/student/mentors/${mentor.id}/connect`}
                  profileHref={`/dashboard/student/mentors/${mentor.id}`}
                />
                <p className="text-sm text-muted" style={{ margin: '0.5rem 0.25rem' }}>{mentor.match.reason}</p>
              </div>
            ))}
          </div>
        ) : (
          <Notice>No alumni mentors are listed yet. Check back after alumni profiles are added.</Notice>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between" style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.5rem' }}>Latest internships</h2>
          <Link href="/dashboard/student/jobs" className="auth-footer-link">Browse all jobs</Link>
        </div>
        {jobs.length ? jobs.map((job) => (
          <div key={job.id} className="card card-body" style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem' }}>
            <div>
              <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '1.125rem' }}>{job.title}</h3>
              <p className="text-muted" style={{ margin: 0 }}>
                {job.company}{job.location ? ` • ${job.location}` : ''}{job.application_deadline ? ` • Apply by ${new Date(`${job.application_deadline}T00:00:00`).toLocaleDateString()}` : ''}
              </p>
              {job.is_demo && <span className="badge" style={{ marginTop: '0.75rem' }}>Sample opportunity</span>}
            </div>
            <Link href={`/dashboard/student/jobs/${job.id}/apply`} className="btn btn-primary" style={{ padding: '0.5rem 1.5rem', flexShrink: 0 }}>Apply</Link>
          </div>
        )) : (
          <Notice>No active internships are available right now.</Notice>
        )}
      </section>
    </div>
  )
}
