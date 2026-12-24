import Link from 'next/link'
import Navbar from '@/components/Navbar'
import { LOGIN_ROLES, SIGNUP_ROLES } from '@/lib/roles'
import '@/app/auth.css'

export default function AuthRoleChooser({ mode }) {
  const isLogin = mode === 'login'
  const roles = isLogin ? LOGIN_ROLES : SIGNUP_ROLES

  return (
    <div className="auth-page">
      <Navbar />
      <main className="auth-main">
        <div className="auth-container">
          <div className="auth-brand">
            <div className="auth-brand-name">SVVV Alumni Platform</div>
          </div>
          <section className="auth-card">
            <h1 className="auth-title">{isLogin ? 'Choose your sign-in' : 'Create your account'}</h1>
            <p className="auth-subtitle">
              {isLogin
                ? 'Select the account type you use at SVVV.'
                : 'Choose the account type that fits you.'}
            </p>
            <div className="auth-role-grid">
              {roles.map((role) => (
                <Link
                  key={role.value}
                  className="auth-role-card"
                  href={`/${isLogin ? 'login' : 'signup'}/${role.value.toLowerCase()}`}
                >
                  <span className="auth-role-icon" aria-hidden="true">{role.icon}</span>
                  <span className="auth-role-name">{role.label}</span>
                  <span className="auth-role-desc">{role.description}</span>
                </Link>
              ))}
            </div>
            {!isLogin && (
              <p className="auth-footer" style={{ lineHeight: 1.5 }}>
                Admin accounts are created by the platform team.{' '}
                <Link className="auth-footer-link" href="/signup/admin">Admin account help</Link>
              </p>
            )}
            <p className="auth-footer">
              {isLogin ? 'New to the platform?' : 'Already have an account?'}{' '}
              <Link className="auth-footer-link" href={isLogin ? '/signup' : '/login'}>
                {isLogin ? 'Create an account' : 'Sign in'}
              </Link>
            </p>
          </section>
        </div>
      </main>
    </div>
  )
}
