import type { NextRequest } from 'next/server'

// Single admin check for every admin API route. There is deliberately no fallback
// password: if ADMIN_PASSWORD isn't configured, all admin requests are refused.
export function isAdmin(req: NextRequest): boolean {
  const expected = process.env.ADMIN_PASSWORD
  const given = req.headers.get('x-admin-password')
  return !!expected && !!given && given === expected
}
