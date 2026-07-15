export const ACCEPTED_EXTENSIONS = ['.doc', '.docx', '.pdf', '.zip']

export const ACCEPTED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/zip',
  'application/x-zip-compressed',
  'application/x-zip',
]

export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024

export function validateFile(file) {
  if (!file) return 'Please choose a file to upload.'

  const name = file.name.toLowerCase()
  const hasAcceptedExtension = ACCEPTED_EXTENSIONS.some((ext) => name.endsWith(ext))
  const hasAcceptedType = !file.type || ACCEPTED_MIME_TYPES.includes(file.type)

  if (!hasAcceptedExtension || !hasAcceptedType) {
    return 'Only .doc, .docx, .pdf, and .zip files are allowed.'
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return 'File is too large. Maximum size is 5MB.'
  }
  return null
}

export function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}
