import crypto from 'crypto';
import bcrypt from 'bcryptjs';

// ============ PASSWORD HASHING ============

const SALT_ROUNDS = 12;

/**
 * Hash a plain-text password using bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

/**
 * Verify a plain-text password against a bcrypt hash
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// ============ TOKEN GENERATION ============

/**
 * Generate a cryptographically secure random token
 */
export function generateToken(length: number = 32): string {
  return crypto.randomBytes(length).toString('hex');
}

/**
 * Generate an email verification token (hex string, URL-safe)
 */
export function generateVerificationToken(): string {
  return crypto.randomBytes(16).toString('hex');
}

/**
 * Generate a password reset token (longer, more secure)
 */
export function generatePasswordResetToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

// ============ ROLE-BASED ACCESS CONTROL ============

/**
 * Role hierarchy: super_admin > admin > vendor > customer
 * A user with a higher role can access routes that require lower roles.
 */
const ROLE_HIERARCHY: Record<string, number> = {
  customer: 1,
  vendor: 2,
  admin: 3,
  super_admin: 4,
};

/**
 * Check if a user's role is in the list of required roles.
 * Uses role hierarchy — a super_admin can access admin routes, etc.
 */
export function isRoleAllowed(userRole: string, requiredRoles: string[]): boolean {
  if (requiredRoles.length === 0) return true;
  if (requiredRoles.includes(userRole)) return true;

  const userLevel = ROLE_HIERARCHY[userRole] ?? 0;
  return requiredRoles.some(
    (role) => userLevel >= (ROLE_HIERARCHY[role] ?? 0)
  );
}

/**
 * Get the numeric level of a role
 */
export function getRoleLevel(role: string): number {
  return ROLE_HIERARCHY[role] ?? 0;
}

/**
 * Check if userRole is at least the minimum required role
 */
export function hasMinimumRole(userRole: string, minimumRole: string): boolean {
  return getRoleLevel(userRole) >= getRoleLevel(minimumRole);
}

// ============ EMAIL VALIDATION ============

/**
 * Basic email format validation
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate password strength
 * Requires at least 8 characters
 */
export function validatePasswordStrength(password: string): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }
  if (password.length > 128) {
    errors.push('Password must be less than 128 characters');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
