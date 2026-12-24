import AuthFormPage from '@/components/AuthFormPage'
import { ROLES } from '@/lib/roles'

export default function AlumniSignupPage({ searchParams }) {
  return <AuthFormPage mode="signup" role={ROLES.ALUMNI} searchParams={searchParams} />
}
