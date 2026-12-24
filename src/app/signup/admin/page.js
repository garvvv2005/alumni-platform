import AuthFormPage from '@/components/AuthFormPage'
import { ROLES } from '@/lib/roles'

export default function AdminSignupPage({ searchParams }) {
  return <AuthFormPage mode="signup" role={ROLES.ADMIN} searchParams={searchParams} />
}
