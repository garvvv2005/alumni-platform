export default function StatCard({ title, value, icon, trend }) {
  return (
    <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted" style={{ margin: 0 }}>{title}</p>
        {icon && <div style={{ fontSize: '1.25rem', color: 'var(--text-muted)' }}>{icon}</div>}
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
        <h3 style={{ fontSize: '2rem', margin: 0, fontWeight: 700, lineHeight: 1 }}>{value}</h3>
      </div>
      {trend && (
        <div className="text-xs font-medium mt-2" style={{ color: trend.startsWith('+') ? '#059669' : '#E11D48' }}>
          {trend} <span className="text-muted font-normal" style={{ marginLeft: '2px' }}>from last month</span>
        </div>
      )}
    </div>
  );
}
