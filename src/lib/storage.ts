import {
  LEGACY_MEDIA_BUCKET,
  MEDIA_BUCKET,
  MEDIA_BUCKET_FALLBACK,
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

const UPLOAD_BUCKETS = [MEDIA_BUCKET, MEDIA_BUCKET_FALLBACK] as const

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
  const rawExt = (fileName.split('.').pop() || 'jpg').toLowerCase()
  const ext = rawExt.replace(/[^a-z0-9]/g, '') || 'jpg'
  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  return `${safeFolder}/${stamp}.${ext}`
}

function formatStorageError(error: { message?: string; name?: string; statusCode?: string }): string {
  const parts = [
    error.message?.trim(),
    error.name ? `(${error.name})` : null,
    error.statusCode ? `[${error.statusCode}]` : null,
  ].filter(Boolean)
  return parts.join(' ') || 'Upload failed'
}

async function uploadToBucket(
  bucket: string,
  path: string,
  file: File,
  contentType: string,
): Promise<{ path: string } | { error: string }> {
  const { data, error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: '3600',
    upsert: true,
    contentType,
  })

  if (error) {
    return { error: formatStorageError(error) }
  }

  return { path: data?.path || path }
}

/**
 * Upload an image to Storage (`images`, then `gallery` fallback) and return its public URL.
 */
export async function uploadMediaFile(
  folder: string,
  file: File,
): Promise<{ publicUrl: string; path: string; bucket: string }> {
  if (!file || file.size <= 0) {
    throw new Error('No file selected or file is empty.')
  }

  const contentType = inferContentType(file)
  if (file.type && !ALLOWED_IMAGE_TYPES.has(file.type) && !file.type.startsWith('image/')) {
    throw new Error(`Unsupported file type: ${file.type || 'unknown'}. Please upload an image.`)
  }

  const path = buildMediaPath(folder, file.name)
  const errors: string[] = []

  for (const bucket of UPLOAD_BUCKETS) {
    const result = await uploadToBucket(bucket, path, file, contentType)
    if ('error' in result) {
      errors.push(`${bucket}: ${result.error}`)
      continue
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(result.path)
    const publicUrl = data.publicUrl?.trim()
    if (!publicUrl) {
      errors.push(`${bucket}: getPublicUrl returned empty for ${result.path}`)
      continue
    }

    return { publicUrl, path: result.path, bucket }
  }

  const hint =
    ' — Create a public Storage bucket named "images" (or "gallery") and allow anon/authenticated INSERT + public SELECT.'
  throw new Error(
    `Upload failed for all buckets (${UPLOAD_BUCKETS.join(', ')}). ${errors.join(' | ')}${hint} Project: ${SUPABASE_URL}`,
  )
}

export function extractStoragePathFromPublicUrl(publicUrl: string): {
  bucket: string
  path: string
} | null {
  try {
    const url = publicUrl.trim()
    if (!url) return null

    const buckets = [MEDIA_BUCKET, MEDIA_BUCKET_FALLBACK, LEGACY_MEDIA_BUCKET]

    for (const bucket of buckets) {
      const marker = `/object/public/${bucket}/`
      const idx = url.indexOf(marker)
      if (idx !== -1) {
        return {
          bucket,
          path: decodeURIComponent(url.slice(idx + marker.length).split('?')[0] ?? ''),
        }
      }
    }

    for (const bucket of buckets) {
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
