import AuthFormPage from '@/components/AuthFormPage'
import { ROLES } from '@/lib/roles'

export default function StudentSignupPage({ searchParams }) {
  return <AuthFormPage mode="signup" role={ROLES.STUDENT} searchParams={searchParams} />
}
