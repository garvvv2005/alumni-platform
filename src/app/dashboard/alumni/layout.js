import { requireRole } from '@/lib/auth'
import { ROLES } from '@/lib/roles'

export default async function AlumniDashboardLayout({ children }) {
  await requireRole([ROLES.ALUMNI, ROLES.FACULTY])
  return children
}
