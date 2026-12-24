import AuthFormPage from '@/components/AuthFormPage'
import { ROLES } from '@/lib/roles'

export default function FacultySignupPage({ searchParams }) {
  return <AuthFormPage mode="signup" role={ROLES.FACULTY} searchParams={searchParams} />
}
