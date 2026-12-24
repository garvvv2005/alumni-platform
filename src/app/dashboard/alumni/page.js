import StatCard from '@/components/StatCard';
import { createClient } from '@/lib/supabase/server';
import { updateMentorshipRequestStatus } from '@/app/actions/student-actions';

export default async function AlumniDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: alumniProfile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', user.id)
    .maybeSingle();
  const { data: requests, error: requestError, count: requestCount } = await supabase
    .from('mentorship_requests')
    .select('id,student_user_id,learning_goals,topics,availability,message,status,created_at', { count: 'exact' })
    .eq('mentor_user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(10);
  const studentIds = [...new Set((requests || []).map((request) => request.student_user_id))];
  const { data: students } = studentIds.length
    ? await supabase.from('profiles').select('id,full_name,department').in('id', studentIds)
    : { data: [] };
  const studentById = new Map((students || []).map((student) => [student.id, student]));
  const alumniFirstName = alumniProfile?.full_name?.split(' ')[0] || 'Alumni';

  return (
    <div>
      <h1 style={{ marginBottom: '2rem', fontSize: '2rem', fontWeight: 600 }}>Welcome back, {alumniFirstName}!</h1>
      
      <div style={{ maxWidth: '340px', marginBottom: '2rem' }}>
        <StatCard title="Mentorship requests" value={requestError ? '—' : String(requestCount || 0)} icon="📩" />
      </div>

      <section>
        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Mentorship Requests</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {requestError && <div className="auth-error" role="alert">Run <code>schema_student_features.sql</code> in Supabase to enable mentorship requests.</div>}
          {!requestError && !requests?.length && <div className="card card-body text-muted">No mentorship requests yet.</div>}
          {(requests || []).map((request) => {
            const student = studentById.get(request.student_user_id);
            return (
              <article className="card card-body" key={request.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', gap: '0.75rem' }}>
                  <h3 style={{ margin: 0, fontSize: '1.125rem' }}>{student?.full_name || 'Student'}</h3>
                  <span className={`badge ${request.status === 'ACCEPTED' ? 'badge-green' : ''}`}>{request.status.toLowerCase()}</span>
                </div>
                {student?.department && <p className="text-sm text-muted" style={{ marginBottom: '0.5rem' }}>{student.department}</p>}
                <p><strong>Goal:</strong> {request.learning_goals}</p>
                <p><strong>Topics:</strong> {request.topics?.join(', ')}</p>
                <p><strong>Availability:</strong> {request.availability}</p>
                {request.message && <p style={{ marginTop: '0.5rem' }}>{request.message}</p>}
                {request.status === 'PENDING' && (
                  <div className="flex gap-2" style={{ marginTop: '1rem' }}>
                    <form action={updateMentorshipRequestStatus}>
                      <input type="hidden" name="request_id" value={request.id} />
                      <button className="btn btn-primary text-sm" type="submit" name="status" value="ACCEPTED">Accept</button>
                    </form>
                    <form action={updateMentorshipRequestStatus}>
                      <input type="hidden" name="request_id" value={request.id} />
                      <button className="btn btn-secondary text-sm" type="submit" name="status" value="REJECTED">Decline</button>
                    </form>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
