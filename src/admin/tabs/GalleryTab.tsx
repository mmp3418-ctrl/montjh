import { ImagePlus, Loader2, Trash2, Upload } from 'lucide-react'
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FC,
} from 'react'
import SafeImage from '../../components/SafeImage'
import {
  deleteGalleryItem,
  fetchGalleryItems,
  insertGalleryImage,
} from '../../lib/gallery'
import { deleteMediaByPublicUrl, uploadMediaFile } from '../../lib/storage'
import { MEDIA_BUCKET, SUPABASE_URL } from '../../lib/supabase'
import type { GalleryItem } from '../../types'
import type { AdminDictionary } from '../i18n'
import type { ToastState } from '../components/AdminToast'

interface GalleryTabProps {
  dict: AdminDictionary
  onToast: (toast: ToastState) => void
}

const GalleryTab: FC<GalleryTabProps> = ({ dict, onToast }) => {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [items, setItems] = useState<GalleryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [progressLabel, setProgressLabel] = useState<string | null>(null)
  const [pageError, setPageError] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)

  const load = async (): Promise<void> => {
    setLoading(true)
    const { items: next, error } = await fetchGalleryItems()
    if (error) {
      const message = error || dict.error
      setPageError(message)
      onToast({ type: 'error', message })
      setItems([])
    } else {
      setPageError(null)
      setItems(next)
    }
    setLoading(false)
  }

  useEffect(() => {
    void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const openFilePicker = (): void => {
    if (uploading) return
    const input = fileInputRef.current
    if (!input) return
    input.value = ''
    input.click()
  }

  const processFiles = async (fileList: FileList | File[]): Promise<void> => {
    const list = Array.from(fileList).filter((file) => file.type.startsWith('image/') || !file.type)
    if (list.length === 0) {
      const message = 'Please choose one or more image files.'
      setPageError(message)
      onToast({ type: 'error', message })
      return
    }

    setUploading(true)
    setPageError(null)

    try {
      for (let i = 0; i < list.length; i += 1) {
        const file = list[i]
        if (!file) continue
        setProgressLabel(`${i + 1}/${list.length}: ${file.name}`)

        const { publicUrl } = await uploadMediaFile('gallery', file)
        const inserted = await insertGalleryImage({
          image_url: publicUrl,
          category: 'gallery',
        })

        if (inserted.error) {
          throw new Error(
            `Storage upload OK, but DB insert failed: ${inserted.error}. Public URL: ${publicUrl}`,
          )
        }

        if (inserted.item) {
          setItems((prev) => [inserted.item as GalleryItem, ...prev.filter((row) => row.id !== inserted.item?.id)])
        }
      }

      onToast({ type: 'success', message: dict.saved })
      await load()
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : `${dict.error} (bucket: ${MEDIA_BUCKET}, project: ${SUPABASE_URL})`
      setPageError(message)
      onToast({ type: 'error', message })
    } finally {
      setUploading(false)
      setProgressLabel(null)
    }
  }

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>): Promise<void> => {
    const files = event.target.files
    // Keep value clearing after read so the same file can be re-selected
    if (!files || files.length === 0) {
      event.target.value = ''
      return
    }
    await processFiles(files)
    event.target.value = ''
  }

  const handleDrop = async (event: DragEvent<HTMLDivElement>): Promise<void> => {
    event.preventDefault()
    event.stopPropagation()
    setDragOver(false)
    if (uploading) return
    if (event.dataTransfer.files?.length) {
      await processFiles(event.dataTransfer.files)
    }
  }

  const handleDelete = async (item: GalleryItem): Promise<void> => {
    if (!window.confirm(dict.confirmDelete)) return
    try {
      const { error } = await deleteGalleryItem(item.id)
      if (error) throw new Error(error)
      if (item.image_url) {
        try {
          await deleteMediaByPublicUrl(item.image_url)
        } catch (cleanupErr) {
          console.warn('[gallery] storage cleanup:', cleanupErr)
        }
      }
      setItems((prev) => prev.filter((row) => row.id !== item.id))
      onToast({ type: 'success', message: dict.saved })
    } catch (err) {
      const message = err instanceof Error ? err.message : dict.error
      setPageError(message)
      onToast({ type: 'error', message })
    }
  }

  if (loading) {
    return <p className="text-sm text-[var(--text-muted)]">{dict.loading}</p>
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            {items.length} {dict.galleryCountLabel}
          </p>
          {progressLabel ? (
            <p className="mt-1 text-xs text-sky">{progressLabel}</p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={openFilePicker}
          disabled={uploading}
          className="btn-primary inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-bold disabled:pointer-events-none disabled:opacity-70"
        >
          {uploading ? <Loader2 size={16} className="animate-spin" /> : <ImagePlus size={16} />}
          {uploading ? dict.uploading : dict.upload}
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        tabIndex={-1}
        disabled={uploading}
        onChange={(e) => void handleUpload(e)}
      />

      <div
        role="button"
        tabIndex={0}
        onClick={openFilePicker}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            openFilePicker()
          }
        }}
        onDragEnter={(event) => {
          event.preventDefault()
          setDragOver(true)
        }}
        onDragOver={(event) => {
          event.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={(event) => {
          event.preventDefault()
          setDragOver(false)
        }}
        onDrop={(event) => void handleDrop(event)}
        className={`glass flex min-h-36 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-8 text-center transition ${
          dragOver
            ? 'border-sky bg-sky/10'
            : 'border-[var(--glass-border)] hover:border-sky/50'
        } ${uploading ? 'pointer-events-none opacity-70' : ''}`}
      >
        <Upload size={22} className="text-sky" />
        <p className="text-sm font-semibold text-[var(--text-primary)]">{dict.uploadDropHint}</p>
        <p className="text-xs text-[var(--text-muted)]">{dict.uploadDropSubhint}</p>
      </div>

      {pageError ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-400/35 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          {pageError}
        </div>
      ) : null}

      {items.length === 0 ? (
        <div className="glass rounded-2xl p-8 text-center text-sm text-[var(--text-muted)]">
          {dict.noGallery}
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li key={item.id} className="glass overflow-hidden rounded-2xl">
              <div className="aspect-[4/3] bg-[var(--bg-deep)]">
                <SafeImage
                  src={item.image_url}
                  alt=""
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="space-y-2 p-3">
                {item.image_url ? (
                  <p
                    className="truncate text-[10px] text-[var(--text-muted)]"
                    dir="ltr"
                    title={item.image_url}
                  >
                    {item.image_url}
                  </p>
                ) : null}
                <button
                  type="button"
                  onClick={() => void handleDelete(item)}
                  className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-red-400/30 bg-red-500/10 text-sm font-semibold text-red-400"
                >
                  <Trash2 size={15} />
                  {dict.delete}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default GalleryTab
