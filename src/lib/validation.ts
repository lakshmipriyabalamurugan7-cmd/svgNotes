export function validateName(name: string): string | null {
  if (!name.trim()) return 'Please enter your name.';
  if (name.trim().length < 2) return 'Name must be at least 2 characters.';
  if (name.trim().length > 60) return 'Name must be 60 characters or fewer.';
  return null;
}

export function validateEmail(email: string): string | null {
  if (!email.trim()) return 'Please enter your email address.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
    return 'Please enter a valid email address.';
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return 'Please enter a password.';
  if (password.length < 8) return 'Password must be at least 8 characters.';
  if (password.length > 72) return 'Password must be 72 characters or fewer.';
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password))
    return 'Password must contain at least one letter and one number.';
  return null;
}

export function validateConfirm(password: string, confirm: string): string | null {
  if (!confirm) return 'Please confirm your password.';
  if (password !== confirm) return 'Passwords do not match.';
  return null;
}
