/**
 * Centralized role utilities for the Alumni Platform.
 * 
 * Single source of truth for role constants, normalization,
 * and dashboard routing. Used by login, signup, Navbar,
 * dashboard layout, and any future role-dependent logic.
 */

/** Valid roles in the system */
export const ROLES = {
  STUDENT: 'STUDENT',
  ALUMNI: 'ALUMNI',
  ADMIN: 'ADMIN',
  FACULTY: 'FACULTY',
}

/** Roles available for public signup (ADMIN excluded) */
export const SIGNUP_ROLES = [
  {
    value: ROLES.STUDENT,
    label: 'Student',
    icon: '🎓',
    description: 'Current student at SVVV',
  },
  {
    value: ROLES.ALUMNI,
    label: 'Alumni',
    icon: '👤',
    description: 'Graduate & professional',
  },
  {
    value: ROLES.FACULTY,
    label: 'Faculty',
    icon: '🏛',
    description: 'Faculty or staff member',
  },
]

/** Account types shown on the role-specific sign-in chooser. */
export const LOGIN_ROLES = [
  ...SIGNUP_ROLES,
  {
    value: ROLES.ADMIN,
    label: 'Admin',
    icon: '🏛️',
    description: 'University platform administrator',
  },
]

/**
 * Normalize any role string to its canonical uppercase form.
 * Returns null if the role is not recognized.
 */
export function normalizeRole(role) {
  if (!role || typeof role !== 'string') return null
  const upper = role.trim().toUpperCase()
  return Object.values(ROLES).includes(upper) ? upper : null
}

/**
 * Map a role to its dashboard path segment.
 * FACULTY shares the alumni dashboard for now.
 * Returns null if the role is not recognized.
 */
export function getDashboardPath(role) {
  const map = {
    [ROLES.STUDENT]: '/dashboard/student',
    [ROLES.ALUMNI]: '/dashboard/alumni',
    [ROLES.ADMIN]: '/dashboard/admin',
    [ROLES.FACULTY]: '/dashboard/alumni',
  }
  const normalized = normalizeRole(role)
  return normalized ? map[normalized] : null
}

/** Return the lowercase route segment used by role-specific auth pages. */
export function getRoleSlug(role) {
  const normalized = normalizeRole(role)
  return normalized ? normalized.toLowerCase() : null
}
