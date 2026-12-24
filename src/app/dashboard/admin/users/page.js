import { createClient } from '@/lib/supabase/server'

export default async function AdminUsersPage({ searchParams }) {
  const params = await searchParams
  const query = String(params?.q || '').trim().toLowerCase()
  const roleFilter = String(params?.role || '').trim().toUpperCase()
  const supabase = await createClient()
  const { data: users, error } = await supabase
    .from('profiles')
    .select('id,full_name,email,role,department,city,country,created_at')
    .order('created_at', { ascending: false })
    .limit(200)

  const visibleUsers = (users || []).filter((user) => {
    const matchesRole = !roleFilter || user.role === roleFilter
    const searchable = [user.full_name, user.email, user.role, user.department, user.city, user.country]
      .filter(Boolean).join(' ').toLowerCase()
    return matchesRole && (!query || searchable.includes(query))
  })

  return (
    <div>
      <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Platform users</h1>
      <p className="text-muted" style={{ marginBottom: '1.5rem' }}>Showing the most recent 200 registered accounts.</p>

      <form method="get" action="/dashboard/admin/users" className="flex gap-2" style={{ flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        <input className="auth-input" type="search" name="q" defaultValue={params?.q || ''} placeholder="Search name, email, or department" aria-label="Search users" style={{ maxWidth: '420px' }} />
        <select className="auth-input" name="role" defaultValue={roleFilter} aria-label="Filter by account role" style={{ maxWidth: '180px' }}>
          <option value="">All account types</option>
          <option value="STUDENT">Student</option>
          <option value="ALUMNI">Alumni</option>
          <option value="FACULTY">Faculty</option>
          <option value="ADMIN">Admin</option>
        </select>
        <button className="btn btn-primary" type="submit">Filter</button>
      </form>

      {error && <div className="auth-error" role="alert">User accounts could not be loaded. Check the Supabase profile table and administrator access.</div>}
      {!error && !visibleUsers.length && <div className="card card-body text-muted">No accounts match these filters.</div>}
      {!!visibleUsers.length && (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '720px' }}>
            <thead>
              <tr>
                {['Name and email', 'Role', 'Department', 'Location', 'Joined'].map((heading) => (
                  <th key={heading} scope="col" style={{ textAlign: 'left', padding: '0.9rem 1rem', borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '0.8rem' }}>{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibleUsers.map((user) => (
                <tr key={user.id}>
                  <td style={{ padding: '0.9rem 1rem', borderBottom: '1px solid var(--border-light)' }}><strong>{user.full_name}</strong><br /><span className="text-sm text-muted">{user.email}</span></td>
                  <td style={{ padding: '0.9rem 1rem', borderBottom: '1px solid var(--border-light)' }}><span className="badge">{user.role}</span></td>
                  <td style={{ padding: '0.9rem 1rem', borderBottom: '1px solid var(--border-light)' }}>{user.department || '—'}</td>
                  <td style={{ padding: '0.9rem 1rem', borderBottom: '1px solid var(--border-light)' }}>{[user.city, user.country].filter(Boolean).join(', ') || '—'}</td>
                  <td style={{ padding: '0.9rem 1rem', borderBottom: '1px solid var(--border-light)' }}>{new Date(user.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
