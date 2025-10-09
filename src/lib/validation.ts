const ALLOWED_FILE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'application/pdf',
  'text/plain',
  'text/csv',
  'application/json',
  'application/zip',
  'application/x-zip-compressed',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
];

const DANGEROUS_EXTENSIONS = [
  '.exe', '.bat', '.cmd', '.com', '.pif', '.scr', '.vbs', '.js', '.jar', '.app', '.deb', '.pkg', '.dmg'
];

export function validateFile(file: File): { isValid: boolean; error?: string } {
  const maxSize = 2 * 1024 * 1024 * 1024; // 2GB
  
  if (file.size > maxSize) {
    return { isValid: false, error: 'File size exceeds 2GB limit' };
  }

  if (file.size === 0) {
    return { isValid: false, error: 'File is empty' };
  }

  const filename = file.name.toLowerCase();
  const hasDangerousExtension = DANGEROUS_EXTENSIONS.some(ext => filename.endsWith(ext));
  
  if (hasDangerousExtension) {
    return { isValid: false, error: 'File type not allowed for security reasons' };
  }

  const hasNullBytes = filename.includes('\x00');
  if (hasNullBytes) {
    return { isValid: false, error: 'Invalid filename' };
  }

  if (filename.length > 255) {
    return { isValid: false, error: 'Filename too long (max 255 characters)' };
  }

  return { isValid: true };
}

export function sanitizeFilename(filename: string): string {
  return filename
    .replace(/[^a-zA-Z0-9.-]/g, '_')
    .replace(/^\.+/, '')
    .replace(/\.+$/, '')
    .substring(0, 255);
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function validateProjectName(name: string): { isValid: boolean; error?: string } {
  if (!name || name.trim().length === 0) {
    return { isValid: false, error: 'Project name is required' };
  }

  if (name.length > 100) {
    return { isValid: false, error: 'Project name too long (max 100 characters)' };
  }

  if (!/^[a-zA-Z0-9\s\-_\.]+$/.test(name)) {
    return { isValid: false, error: 'Project name contains invalid characters' };
  }

  return { isValid: true };
}