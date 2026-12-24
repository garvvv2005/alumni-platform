import Link from 'next/link'
import ProfileCard from '@/components/ProfileCard'
import { createClient } from '@/lib/supabase/server'
import { getAlumniDirectory } from '@/lib/alumni'

export default async function StudentMentorsPage({ searchParams }) {
  const params = await searchParams
  const search = String(params?.q || '').trim().toLowerCase()
  const supabase = await createClient()
  const { alumni, error } = await getAlumniDirectory(supabase, { mentorsOnly: true })
  const mentors = alumni.filter((mentor) => {
    if (!search) return true
    return [mentor.fullName, mentor.title, mentor.department, mentor.company, mentor.industry, ...mentor.skills]
      .filter(Boolean).join(' ').toLowerCase().includes(search)
  })

  return (
    <div>
      <div className="flex items-center justify-between" style={{ marginBottom: '1.5rem', gap: '1rem' }}>
        <div>
          <p className="text-sm text-muted" style={{ marginBottom: '0.25rem' }}><Link href="/dashboard/student">Student Hub</Link> / Mentors</p>
          <h1 style={{ fontSize: '2rem' }}>Find an alumni mentor</h1>
        </div>
      </div>

      <form method="get" style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <input
          className="auth-input"
          type="search"
          name="q"
          defaultValue={params?.q || ''}
          placeholder="Search by name, role, company, or skill"
          aria-label="Search mentors"
        />
        <button className="btn btn-primary" type="submit">Search</button>
      </form>

      {error && (
        <div className="auth-error" role="alert">
          Mentor data isn’t ready. Run <code>schema_student_features.sql</code> in your Supabase SQL Editor.
        </div>
      )}
      {mentors.length ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {mentors.map((mentor) => (
            <ProfileCard
              key={mentor.id}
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
          ))}
        </div>
      ) : !error ? (
        <div className="card card-body text-muted">No mentors match that search. Try another name, company, or skill.</div>
      ) : null}
    </div>
  )
}
