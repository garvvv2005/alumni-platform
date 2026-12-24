import { requireRole } from '@/lib/auth'
import { ROLES } from '@/lib/roles'

export default async function StudentDashboardLayout({ children }) {
  await requireRole([ROLES.STUDENT])
  return children
}
