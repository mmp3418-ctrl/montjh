import { ImageOff } from 'lucide-react'
import { useEffect, useState, type FC, type ImgHTMLAttributes, type ReactNode } from 'react'
import { isHttpImageUrl } from '../lib/storage'

interface SafeImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'onError'> {
  src: string | null | undefined
  fallback?: ReactNode
  fallbackClassName?: string
}

/**
 * Renders remote/local images with a clean fallback when the URL is empty or fails to load.
 */
const SafeImage: FC<SafeImageProps> = ({
  src,
  alt = '',
  className = '',
  fallback,
  fallbackClassName = '',
  ...rest
}) => {
  const resolved = src?.trim() || ''
  const usable = isHttpImageUrl(resolved)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [resolved])

  if (!usable || failed) {
    if (fallback) return <>{fallback}</>
    return (
      <div
        className={`flex h-full w-full items-center justify-center bg-[var(--bg-deep)] text-[var(--text-muted)] ${fallbackClassName}`}
        role="img"
        aria-label={alt || 'Image unavailable'}
      >
        <ImageOff size={22} strokeWidth={1.5} aria-hidden="true" />
      </div>
    )
  }

  return (
    <img
      {...rest}
      key={resolved}
      src={resolved}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
      decoding="async"
    />
  )
}

export default SafeImage
