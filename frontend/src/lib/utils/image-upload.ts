import { MAX_FILE_SIZE, ACCEPTED_IMAGE_TYPES } from '@/lib/validations/profile'

export function validateImage(file: File): { valid: boolean; error?: string } {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return { valid: false, error: 'Invalid file type. Please upload a JPEG, PNG, or WebP image.' }
  }

  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: 'File size too large. Max size is 2MB.' }
  }

  return { valid: true }
}

export function getInitials(name: string): string {
  return name
    .slice(0, 2)
    .toUpperCase()
}
