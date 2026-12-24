import ProfileCard from '@/components/ProfileCard'
import { getAlumniDirectory } from '@/lib/alumni'
import { createClient } from '@/lib/supabase/server'

export default async function AlumniNetworkPage({ searchParams }) {
  const params = await searchParams
  const query = String(params?.q || '').trim().toLowerCase()
  const supabase = await createClient()
  const { alumni, error } = await getAlumniDirectory(supabase)
  const visibleAlumni = query
    ? alumni.filter((person) => [person.fullName, person.title, person.department, person.company, person.location, ...(person.skills || [])]
      .filter(Boolean).some((value) => value.toLowerCase().includes(query)))
    : alumni

  return (
    <div>
      <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Alumni network</h1>
      <p className="text-muted" style={{ marginBottom: '1.5rem' }}>Browse alumni profiles and find people to connect with across the SVVV community.</p>

      <form method="get" action="/dashboard/alumni/network" className="flex gap-2" style={{ maxWidth: '640px', marginBottom: '1.5rem' }}>
        <input className="auth-input" type="search" name="q" defaultValue={params?.q || ''} placeholder="Search by name, role, company, or skill" aria-label="Search alumni" />
        <button className="btn btn-primary" type="submit">Search</button>
      </form>

      {error && <div className="auth-error" role="alert">Alumni records could not be loaded. Confirm the profile and student feature schemas are set up in Supabase.</div>}
      {!error && !visibleAlumni.length && <div className="card card-body text-muted">{query ? 'No alumni match that search.' : 'There are no alumni profiles to show yet.'}</div>}

      {!!visibleAlumni.length && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))', gap: '1.25rem' }}>
          {visibleAlumni.map((person) => (
            <ProfileCard
              key={person.id}
              name={person.fullName}
              role={person.title}
              department={person.department}
              company={person.company}
              location={person.location}
              year={person.admissionYear || person.year}
              yearLabel={person.admissionYear ? 'Admitted' : 'Class of'}
              isMentor={person.isMentorAvailable}
              isDemo={person.isDemo}
              demoLabel={person.sourceTitle ? 'Public directory sample' : 'Sample profile'}
            />
          ))}
        </div>
      )}
    </div>
  )
}
