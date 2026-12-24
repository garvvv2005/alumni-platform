import AuthFormPage from '@/components/AuthFormPage'
import { ROLES } from '@/lib/roles'

export default function AlumniLoginPage({ searchParams }) {
  return <AuthFormPage mode="login" role={ROLES.ALUMNI} searchParams={searchParams} />
}
