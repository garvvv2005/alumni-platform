import Link from 'next/link';

export default function ProfileCard({
  name,
  role,
  department,
  year,
  company,
  location,
  yearLabel = 'Class of',
  isMentor,
  isDemo = false,
  demoLabel = 'Sample profile',
  profileHref,
  connectHref,
}) {
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="card-body flex flex-col gap-4" style={{ flex: 1 }}>
        <div className="flex gap-4 items-center">
          <div className="avatar avatar-lg">
            {name ? name.charAt(0) : 'U'}
          </div>
          <div>
            <h3 style={{ fontSize: '1.125rem', margin: 0, lineHeight: 1.2 }}>{name}</h3>
            <p className="text-sm text-muted" style={{ margin: 0, marginTop: '4px' }}>
              {role || 'Alumni'}{year ? ` • ${yearLabel} ${year}` : ''}
            </p>
          </div>
        </div>
        
        <div className="text-sm text-muted flex flex-col gap-2">
          {department && (
            <div className="flex gap-2">
              <span className="font-medium" style={{ width: '80px' }}>Dept:</span>
              <span className="text-foreground">{department}</span>
            </div>
          )}
          {company && (
            <div className="flex gap-2">
              <span className="font-medium" style={{ width: '80px' }}>Works at:</span>
              <span className="text-foreground">{company}</span>
            </div>
          )}
          {location && (
            <div className="flex gap-2">
              <span className="font-medium" style={{ width: '80px' }}>Location:</span>
              <span className="text-foreground">{location}</span>
            </div>
          )}
        </div>
        
        {isMentor && !isDemo && (
          <div style={{ marginTop: 'auto', paddingTop: '1rem' }}>
            <span className="badge badge-blue">
              Open to Mentoring
            </span>
          </div>
        )}
        {isDemo && (
          <span className="badge" style={{ alignSelf: 'flex-start', marginTop: '0.25rem' }}>
            {demoLabel}
          </span>
        )}
      </div>

      {(connectHref || profileHref) && (
        <div style={{ padding: '1rem', borderTop: '1px solid var(--border)', background: 'var(--surface-hover)', display: 'flex', gap: '0.5rem' }}>
          {connectHref && (
            <Link href={connectHref} className="btn btn-primary text-sm flex" style={{ flex: 1, padding: '0.5rem' }}>
              Connect
            </Link>
          )}
          {profileHref && (
            <Link href={profileHref} className="btn btn-secondary text-sm flex" style={{ flex: 1, padding: '0.5rem' }}>
              View profile
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
