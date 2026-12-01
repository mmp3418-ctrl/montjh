import {
  LEGACY_MEDIA_BUCKET,
  MEDIA_BUCKET,
  SUPABASE_URL,
  supabase,
} from './supabase'

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
  'image/avif',
])

function sanitizeFileName(name: string): string {
  const base = name.trim().split(/[/\\]/).pop() || 'upload'
  return base
    .replace(/\s+/g, '-')
    .replace(/[^a-zA-Z0-9._-]/g, '')
    .toLowerCase()
    .slice(0, 120)
}

function inferContentType(file: File): string {
  if (file.type && file.type.startsWith('image/')) return file.type
  const lower = file.name.toLowerCase()
  if (lower.endsWith('.png')) return 'image/png'
  if (lower.endsWith('.webp')) return 'image/webp'
  if (lower.endsWith('.gif')) return 'image/gif'
  if (lower.endsWith('.svg')) return 'image/svg+xml'
  if (lower.endsWith('.avif')) return 'image/avif'
  return 'image/jpeg'
}

export function buildMediaPath(folder: string, fileName: string): string {
  const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, '') || 'uploads'
  const safe = sanitizeFileName(fileName) || 'upload.bin'
  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  return `${safeFolder}/${stamp}-${safe}`
}

function formatStorageError(error: { message?: string; name?: string; statusCode?: string }): string {
  const parts = [
    error.message?.trim(),
    error.name ? `(${error.name})` : null,
    error.statusCode ? `[${error.statusCode}]` : null,
  ].filter(Boolean)
  return parts.join(' ') || 'Upload failed'
}

/**
 * Upload an image to the public `images` bucket and return its public URL.
 * Awaits storage upload fully before returning so callers can persist the URL.
 */
export async function uploadMediaFile(
  folder: string,
  file: File,
): Promise<{ publicUrl: string; path: string }> {
  if (!file || file.size <= 0) {
    throw new Error('No file selected or file is empty.')
  }

  const contentType = inferContentType(file)
  if (file.type && !ALLOWED_IMAGE_TYPES.has(file.type) && !file.type.startsWith('image/')) {
    throw new Error(`Unsupported file type: ${file.type || 'unknown'}. Please upload an image.`)
  }

  const path = buildMediaPath(folder, file.name)

  const { data: uploadData, error } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(path, file, {
      cacheControl: '3600',
      upsert: true,
      contentType,
    })

  if (error) {
    const hint =
      /bucket|not found|404/i.test(error.message)
        ? ` — Create a public Storage bucket named "${MEDIA_BUCKET}" in Supabase and allow authenticated uploads.`
        : /policy|permission|row-level|403|401/i.test(error.message)
          ? ' — Check Storage RLS policies for authenticated INSERT/UPDATE and public SELECT on the images bucket.'
          : ''
    throw new Error(`${formatStorageError(error)}${hint}`)
  }

  const storedPath = uploadData?.path || path
  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(storedPath)
  const publicUrl = data.publicUrl?.trim()

  if (!publicUrl) {
    throw new Error(
      `Upload succeeded but getPublicUrl returned empty. Bucket: ${MEDIA_BUCKET}, path: ${storedPath}, project: ${SUPABASE_URL}`,
    )
  }

  return { publicUrl, path: storedPath }
}

export function extractStoragePathFromPublicUrl(publicUrl: string): {
  bucket: string
  path: string
} | null {
  try {
    const url = publicUrl.trim()
    if (!url) return null

    for (const bucket of [MEDIA_BUCKET, LEGACY_MEDIA_BUCKET]) {
      const marker = `/object/public/${bucket}/`
      const idx = url.indexOf(marker)
      if (idx !== -1) {
        return {
          bucket,
          path: decodeURIComponent(url.slice(idx + marker.length).split('?')[0] ?? ''),
        }
      }
    }

    // Signed URL style fallback
    for (const bucket of [MEDIA_BUCKET, LEGACY_MEDIA_BUCKET]) {
      const marker = `/object/sign/${bucket}/`
      const idx = url.indexOf(marker)
      if (idx !== -1) {
        const rest = url.slice(idx + marker.length)
        const pathOnly = rest.split('?')[0] ?? ''
        return { bucket, path: decodeURIComponent(pathOnly) }
      }
    }

    return null
  } catch {
    return null
  }
}

export async function deleteMediaByPublicUrl(publicUrl: string): Promise<void> {
  const parsed = extractStoragePathFromPublicUrl(publicUrl)
  if (!parsed?.path) return

  const { error } = await supabase.storage.from(parsed.bucket).remove([parsed.path])
  if (error) {
    throw new Error(formatStorageError(error))
  }
}

/** True when a string looks like an absolute http(s) image URL. */
export function isHttpImageUrl(value: string | null | undefined): boolean {
  const trimmed = value?.trim()
  if (!trimmed) return false
  return /^https?:\/\//i.test(trimmed) || trimmed.startsWith('/')
}
