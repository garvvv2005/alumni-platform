import AuthFormPage from '@/components/AuthFormPage'
import { ROLES } from '@/lib/roles'

export default function FacultyLoginPage({ searchParams }) {
  return <AuthFormPage mode="login" role={ROLES.FACULTY} searchParams={searchParams} />
}
