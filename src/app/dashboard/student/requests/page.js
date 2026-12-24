import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

export default async function StudentRequestsPage({ searchParams }) {
  const params = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: requests, error } = await supabase
    .from('mentorship_requests')
    .select('id,mentor_name,mentor_user_id,learning_goals,topics,availability,message,status,created_at')
    .eq('student_user_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div>
      <p className="text-sm text-muted" style={{ marginBottom: '0.25rem' }}><Link href="/dashboard/student">Student Hub</Link> / My Requests</p>
      <h1 style={{ fontSize: '2rem', marginBottom: '1rem' }}>My mentorship requests</h1>
      {params?.sent === '1' && <div className="auth-success" role="status">Your mentorship request has been sent.</div>}
      {params?.error && <div className="auth-error" role="alert">{params.error}</div>}
      {error && <div className="auth-error" role="alert">Requests are not available yet. Run <code>schema_student_features.sql</code> in your Supabase SQL Editor.</div>}

      {requests?.length ? (
        <div className="flex flex-col gap-4">
          {requests.map((request) => (
            <article className="card card-body" key={request.id}>
              <div className="flex items-center justify-between" style={{ gap: '1rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                <h2 style={{ fontSize: '1.2rem' }}>Request to {request.mentor_name}</h2>
                <span className={`badge ${request.status === 'ACCEPTED' ? 'badge-green' : ''}`}>{request.status.toLowerCase()}</span>
              </div>
              {!request.mentor_user_id && (
                <p className="text-sm text-muted" style={{ marginBottom: '0.75rem' }}>This request is linked to a public directory sample, not an account in this app. It is saved for demonstration and was not delivered to the listed person.</p>
              )}
              <p><strong>Goal:</strong> {request.learning_goals}</p>
              <p><strong>Topics:</strong> {request.topics?.join(', ')}</p>
              <p><strong>Availability:</strong> {request.availability}</p>
              {request.message && <p style={{ marginTop: '0.5rem' }}>{request.message}</p>}
              <p className="text-sm text-muted" style={{ marginTop: '0.75rem' }}>Sent {new Date(request.created_at).toLocaleDateString()}</p>
            </article>
          ))}
        </div>
      ) : !error ? (
        <div className="card card-body">
          <p className="text-muted" style={{ marginBottom: '1rem' }}>You haven’t sent a mentorship request yet.</p>
          <Link href="/dashboard/student/mentors" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>Find a mentor</Link>
        </div>
      ) : null}
    </div>
  )
}
