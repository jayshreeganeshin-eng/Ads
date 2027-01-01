export const ADMIN_EMAIL = 'jayshreeganesh.in@gmail.com';

export function isAuthorizedAdminEmail(email, emailVerified) {
  if (!email || emailVerified !== true) return false;
  return String(email).trim().toLowerCase() === ADMIN_EMAIL.toLowerCase();
}

export function isAuthorizedAdminUser(user) {
  if (!user || !user.email) return false;
  return isAuthorizedAdminEmail(user.email, user.emailVerified);
}
