import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getAlumniById } from '@/lib/alumni'

export default async function StudentMentorProfilePage({ params }) {
  const { id } = await params
  const supabase = await createClient()
  const { alumni, error } = await getAlumniById(supabase, id)

  if (!alumni) {
    return (
      <div>
        <Link href="/dashboard/student/mentors" className="auth-footer-link">← Back to mentors</Link>
        <div className="card card-body" style={{ marginTop: '1rem' }}>
          <h1 style={{ marginBottom: '0.5rem' }}>Profile unavailable</h1>
          <p className="text-muted">{error ? 'Mentor data is not available yet.' : 'This alumni profile could not be found.'}</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <Link href="/dashboard/student/mentors" className="auth-footer-link">← Back to mentors</Link>
      <section className="card card-body" style={{ marginTop: '1rem', maxWidth: '780px' }}>
        <div className="flex items-center gap-4" style={{ marginBottom: '1.5rem' }}>
          <div className="avatar avatar-lg">{alumni.fullName?.charAt(0) || 'A'}</div>
          <div>
            <h1 style={{ fontSize: '2rem' }}>{alumni.fullName}</h1>
            <p className="text-muted">{alumni.title || 'Alumni'}{alumni.company ? ` at ${alumni.company}` : ''}</p>
          </div>
        </div>

        {alumni.isDemo && <span className="badge" style={{ marginBottom: '1rem' }}>{alumni.sourceTitle ? 'Public directory sample' : 'Fictional sample profile'}</span>}
        {alumni.isMentorAvailable && !alumni.isDemo && <span className="badge badge-blue" style={{ marginBottom: '1rem' }}>Open to mentoring</span>}
        {alumni.isDemo && <span className="badge badge-blue" style={{ marginBottom: '1rem', marginLeft: '0.5rem' }}>Demo request flow only</span>}

        <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', margin: '1.5rem 0' }}>
          {[
            ['Department', alumni.department],
            ['Admission year', alumni.admissionYear],
            ['Graduation year', alumni.year],
            ['Industry', alumni.industry],
            ['Location', alumni.location],
          ].filter(([, value]) => value).map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-muted">{label}</dt>
              <dd style={{ fontWeight: 500 }}>{value}</dd>
            </div>
          ))}
        </dl>

        {alumni.sourceTitle && alumni.sourceUrl && (
          <p className="text-sm text-muted" style={{ marginBottom: '1.5rem' }}>
            Source: <a href={alumni.sourceUrl} target="_blank" rel="noreferrer">{alumni.sourceTitle}{alumni.sourcePublicationYear ? ` (${alumni.sourcePublicationYear})` : ''}</a>
          </p>
        )}

        {alumni.bio && <p style={{ marginBottom: '1.5rem', lineHeight: 1.7 }}>{alumni.bio}</p>}
        {alumni.skills.length > 0 && (
          <div style={{ marginBottom: '1.5rem' }}>
            <h2 className="text-sm font-semibold" style={{ marginBottom: '0.75rem' }}>Skills and mentoring topics</h2>
            <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
              {alumni.skills.map((skill) => <span className="badge" key={skill}>{skill}</span>)}
            </div>
          </div>
        )}

        {alumni.isMentorAvailable && (
          <Link href={`/dashboard/student/mentors/${alumni.id}/connect`} className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
            {alumni.isDemo ? 'Try mentorship request' : 'Request mentorship'}
          </Link>
        )}
      </section>
    </div>
  )
}
