import { requireRole } from '@/lib/auth'
import { ROLES } from '@/lib/roles'

export default async function AdminDashboardLayout({ children }) {
  await requireRole([ROLES.ADMIN])
  return children
}
