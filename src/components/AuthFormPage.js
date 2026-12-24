import Link from 'next/link'
import Navbar from '@/components/Navbar'
import { login, signup } from '@/app/login/actions'
import { ROLES } from '@/lib/roles'
import '@/app/auth.css'

const ROLE_DETAILS = {
  [ROLES.STUDENT]: { label: 'Student', icon: '🎓' },
  [ROLES.ALUMNI]: { label: 'Alumni', icon: '👤' },
  [ROLES.ADMIN]: { label: 'Admin', icon: '🏛️' },
  [ROLES.FACULTY]: { label: 'Faculty', icon: '🏫' },
}

export default async function AuthFormPage({ mode, role, searchParams }) {
  const isSignup = mode === 'signup'
  const details = ROLE_DETAILS[role]
  const params = await searchParams
  const error = params?.error
  const notice = params?.notice

  if (isSignup && role === ROLES.ADMIN) {
    return (
      <div className="auth-page">
        <Navbar />
        <main className="auth-main">
          <div className="auth-container">
            <div className="auth-brand">
              <div className="auth-brand-name">SVVV Alumni Platform</div>
            </div>
            <section className="auth-card">
              <h1 className="auth-title">Admin account</h1>
              <p className="auth-subtitle">
                Admin accounts are issued by the platform team. Contact your university administrator to get access.
              </p>
              <Link className="auth-submit" href="/login/admin" style={{ display: 'flex', textAlign: 'center' }}>
                Go to admin sign in
              </Link>
              <p className="auth-footer">
                <Link className="auth-footer-link" href="/signup">Back to account types</Link>
              </p>
            </section>
          </div>
        </main>
      </div>
    )
  }

  const action = isSignup ? signup.bind(null, role) : login.bind(null, role)
  const switchHref = `/${isSignup ? 'login' : 'signup'}/${role.toLowerCase()}`

  return (
    <div className="auth-page">
      <Navbar />
      <main className="auth-main">
        <div className="auth-container">
          <div className="auth-brand">
            <div className="auth-brand-name">SVVV Alumni Platform</div>
          </div>
          <section className="auth-card">
            <div className="auth-role-label" style={{ textAlign: 'center', marginBottom: '0.5rem' }}>
              <span aria-hidden="true" style={{ marginRight: '0.4rem' }}>{details.icon}</span>
              {details.label} account
            </div>
            <h1 className="auth-title">{isSignup ? 'Create your account' : 'Sign in'}</h1>
            <p className="auth-subtitle">
              {isSignup
                ? `Register for your SVVV ${details.label.toLowerCase()} account.`
                : `Sign in to your SVVV ${details.label.toLowerCase()} account.`}
            </p>

            {error && <div className="auth-error" role="alert">{error}</div>}
            {notice && <div className="auth-success" role="status">{notice}</div>}

            <form action={action} className="auth-form">
              {isSignup && (
                <div className="auth-field">
                  <label className="auth-label" htmlFor="full_name">Full name</label>
                  <input className="auth-input" id="full_name" name="full_name" type="text" autoComplete="name" required />
                </div>
              )}
              <div className="auth-field">
                <label className="auth-label" htmlFor="email">Email</label>
                <input className="auth-input" id="email" name="email" type="email" autoComplete="email" required />
              </div>
              <div className="auth-field">
                <label className="auth-label" htmlFor="password">Password</label>
                <input
                  className="auth-input"
                  id="password"
                  name="password"
                  type="password"
                  autoComplete={isSignup ? 'new-password' : 'current-password'}
                  minLength={isSignup ? 6 : undefined}
                  required
                />
              </div>
              <button className="auth-submit" type="submit">
                {isSignup ? 'Create account' : 'Sign in'}
              </button>
            </form>

            <p className="auth-footer">
              {isSignup ? 'Already have an account?' : 'Need an account?'}{' '}
              <Link className="auth-footer-link" href={switchHref}>
                {isSignup ? 'Sign in' : 'Sign up'}
              </Link>
            </p>
            <p className="auth-footer" style={{ marginTop: '0.75rem' }}>
              <Link className="auth-footer-link" href={`/${isSignup ? 'signup' : 'login'}`}>
                Change account type
              </Link>
            </p>
          </section>
        </div>
      </main>
    </div>
  )
}
