import AuthFormPage from '@/components/AuthFormPage'
import { ROLES } from '@/lib/roles'

export default function StudentLoginPage({ searchParams }) {
  return <AuthFormPage mode="login" role={ROLES.STUDENT} searchParams={searchParams} />
}
