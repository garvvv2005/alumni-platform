import Link from 'next/link'
import MentorshipRequestForm from '@/components/MentorshipRequestForm'
import { createClient } from '@/lib/supabase/server'
import { getAlumniById } from '@/lib/alumni'

export default async function ConnectWithMentorPage({ params, searchParams }) {
  const { id } = await params
  const query = await searchParams
  const supabase = await createClient()
  const { alumni } = await getAlumniById(supabase, id)

  if (!alumni || !alumni.isMentorAvailable) {
    return (
      <div className="card card-body">
        <h1 style={{ marginBottom: '0.5rem' }}>Mentor unavailable</h1>
        <p className="text-muted" style={{ marginBottom: '1rem' }}>This alumni is not currently accepting mentorship requests.</p>
        <Link href="/dashboard/student/mentors" className="auth-footer-link">Browse other mentors</Link>
      </div>
    )
  }

  return (
    <div>
      <p className="text-sm text-muted" style={{ marginBottom: '0.5rem' }}>
        <Link href="/dashboard/student/mentors">Mentors</Link> / Request mentorship
      </p>
      <h1 style={{ fontSize: '2rem', marginBottom: '1.5rem' }}>{alumni.isDemo ? 'Try a mentorship request' : 'Request mentorship'} with {alumni.fullName}</h1>
      {alumni.isDemo && (
        <div className="auth-success" style={{ maxWidth: '720px' }}>
          {alumni.sourceTitle ? (
            <>This sample entry is from the public {alumni.sourceTitle}. It is not connected to an account in this app, so your request will be saved for demonstration and will not be delivered to the listed person. <a href={alumni.sourceUrl} target="_blank" rel="noreferrer">View source</a>.</>
          ) : (
            <>This is a fictional sample profile. Your request will be saved as a demo request; this profile is not a signed-in alumni account.</>
          )}
        </div>
      )}
      <MentorshipRequestForm mentorId={alumni.id} mentorName={alumni.fullName} error={query?.error} />
    </div>
  )
}
