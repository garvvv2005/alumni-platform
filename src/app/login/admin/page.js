import AuthFormPage from '@/components/AuthFormPage'
import { ROLES } from '@/lib/roles'

export default function AdminLoginPage({ searchParams }) {
  return <AuthFormPage mode="login" role={ROLES.ADMIN} searchParams={searchParams} />
}
