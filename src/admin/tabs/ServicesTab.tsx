import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Trash2, WandSparkles } from 'lucide-react'
import { useEffect, useState, type FC, type FormEvent } from 'react'
import ServiceIcon, { SERVICE_ICON_OPTIONS } from '../../components/ServiceIcon'
import { AMENITY_DEFINITIONS } from '../../data/amenities'
import { supabase } from '../../lib/supabase'
import type { ServiceCategory, ServiceRow } from '../../types'
import { isServiceActive, normalizeServiceCategory } from '../../utils/services'
import type { AdminDictionary } from '../i18n'
import { AdminInput, AdminSelect, AdminTextarea } from '../components/AdminField'
import type { ToastState } from '../components/AdminToast'

interface ServicesTabProps {
  dict: AdminDictionary
  onToast: (toast: ToastState) => void
}

type ServiceForm = {
  id?: string
  title_ar: string
  title_en: string
  description_ar: string
  description_en: string
  icon_name: string
  category: ServiceCategory
  is_active: boolean
  sort_order: number
}

const emptyForm = (sortOrder: number): ServiceForm => ({
  title_ar: '',
  title_en: '',
  description_ar: '',
  description_en: '',
  icon_name: 'BriefcaseBusiness',
  category: 'amenity',
  is_active: true,
  sort_order: sortOrder,
})

function categoryLabel(dict: AdminDictionary, category: ServiceCategory): string {
  if (category === 'service') return dict.categoryService
  if (category === 'amenity') return dict.categoryAmenity
  return dict.categoryRecreation
}

const ServicesTab: FC<ServicesTabProps> = ({ dict, onToast }) => {
  const [items, setItems] = useState<ServiceRow[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [seeding, setSeeding] = useState(false)
  const [editing, setEditing] = useState<ServiceForm | null>(null)

  const load = async (): Promise<void> => {
    setLoading(true)
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .order('sort_order', { ascending: true })

    if (error) {
      onToast({ type: 'error', message: error.message || dict.error })
      setItems([])
    } else {
      setItems(
        ((data as ServiceRow[]) ?? []).map((row) => ({
          ...row,
          category: normalizeServiceCategory(row.category),
          is_active: isServiceActive(row),
        })),
      )
    }
    setLoading(false)
  }

  useEffect(() => {
    void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const openCreate = (): void => {
    const nextOrder =
      items.reduce((max, item) => Math.max(max, item.sort_order ?? 0), 0) + 1
    setEditing(emptyForm(nextOrder))
  }

  const openEdit = (item: ServiceRow): void => {
    setEditing({
      id: item.id,
      title_ar: item.title_ar,
      title_en: item.title_en,
      description_ar: item.description_ar ?? '',
      description_en: item.description_en ?? '',
      icon_name: item.icon || item.icon_name || 'BriefcaseBusiness',
      category: normalizeServiceCategory(item.category),
      is_active: isServiceActive(item),
      sort_order: item.sort_order ?? 0,
    })
  }

  const handleSave = async (event: FormEvent): Promise<void> => {
    event.preventDefault()
    if (!editing) return
    if (!editing.title_ar.trim() || !editing.title_en.trim()) {
      onToast({ type: 'error', message: dict.error })
      return
    }

    setSaving(true)
    try {
      const payload = {
        title_ar: editing.title_ar.trim(),
        title_en: editing.title_en.trim(),
        description_ar: editing.description_ar.trim() || null,
        description_en: editing.description_en.trim() || null,
        icon: editing.icon_name,
        icon_name: editing.icon_name,
        category: editing.category,
        is_active: editing.is_active,
        sort_order: Number(editing.sort_order) || 0,
      }

      if (editing.id) {
        const { error } = await supabase.from('services').update(payload).eq('id', editing.id)
        if (error) throw new Error(error.message)
      } else {
        const { error } = await supabase.from('services').insert(payload)
        if (error) throw new Error(error.message)
      }

      setEditing(null)
      onToast({ type: 'success', message: dict.saved })
      await load()
    } catch (err) {
      onToast({
        type: 'error',
        message: err instanceof Error ? err.message : dict.error,
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string): Promise<void> => {
    if (!window.confirm(dict.confirmDelete)) return
    const { error } = await supabase.from('services').delete().eq('id', id)
    if (error) {
      onToast({ type: 'error', message: error.message || dict.error })
      return
    }
    onToast({ type: 'success', message: dict.saved })
    await load()
  }

  const toggleActive = async (item: ServiceRow): Promise<void> => {
    const next = !isServiceActive(item)
    const { error } = await supabase
      .from('services')
      .update({ is_active: next })
      .eq('id', item.id)

    if (error) {
      onToast({
        type: 'error',
        message: `${error.message} — Run: ALTER TABLE services ADD COLUMN IF NOT EXISTS is_active boolean DEFAULT true;`,
      })
      return
    }
    await load()
  }

  const seedAmenitiesCatalog = async (): Promise<void> => {
    setSeeding(true)
    try {
      const existingAmenityTitles = new Set(
        items
          .filter((row) => normalizeServiceCategory(row.category) === 'amenity')
          .map((row) => row.title_en.trim().toLowerCase()),
      )

      const missing = AMENITY_DEFINITIONS.filter(
        (def) => !existingAmenityTitles.has(def.title_en.trim().toLowerCase()),
      )

      if (missing.length === 0) {
        onToast({ type: 'success', message: dict.saved })
        return
      }

      const payload = missing.map((def) => ({
        title_ar: def.title_ar,
        title_en: def.title_en,
        description_ar: def.description_ar,
        description_en: def.description_en,
        icon: def.icon_name,
        icon_name: def.icon_name,
        category: 'amenity',
        is_active: true,
        sort_order: def.sort_order,
      }))

      const { error } = await supabase.from('services').insert(payload)
      if (error) throw new Error(error.message)

      onToast({ type: 'success', message: dict.saved })
      await load()
    } catch (err) {
      onToast({
        type: 'error',
        message: err instanceof Error ? err.message : dict.error,
      })
    } finally {
      setSeeding(false)
    }
  }

  const swapOrder = async (index: number, direction: -1 | 1): Promise<void> => {
    const target = index + direction
    if (target < 0 || target >= items.length) return
    const a = items[index]
    const b = items[target]
    if (!a || !b) return
    const aOrder = a.sort_order
    const bOrder = b.sort_order

    const updates = await Promise.all([
      supabase.from('services').update({ sort_order: bOrder }).eq('id', a.id),
      supabase.from('services').update({ sort_order: aOrder }).eq('id', b.id),
    ])

    const failed = updates.find((res) => res.error)
    if (failed?.error) {
      onToast({ type: 'error', message: failed.error.message || dict.error })
      return
    }
    await load()
  }

  if (loading) {
    return <p className="text-sm text-[var(--text-muted)]">{dict.loading}</p>
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[var(--text-secondary)]">
          {items.length} {dict.tabs.services}
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={seeding}
            onClick={() => void seedAmenitiesCatalog()}
            className="btn-secondary inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-bold disabled:opacity-70"
          >
            <WandSparkles size={16} />
            {seeding ? dict.saving : dict.seedAmenities}
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="btn-primary inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-bold"
          >
            <Plus size={16} />
            {dict.add}
          </button>
        </div>
      </div>

      {editing ? (
        <form onSubmit={(e) => void handleSave(e)} className="glass rounded-2xl p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              {editing.id ? dict.edit : dict.add}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-lg px-3 py-1.5 text-sm text-[var(--text-muted)] hover:bg-white/5"
            >
              {dict.cancel}
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <AdminInput
              label="Title (AR)"
              value={editing.title_ar}
              onChange={(e) => setEditing({ ...editing, title_ar: e.target.value })}
              dir="rtl"
              required
            />
            <AdminInput
              label="Title (EN)"
              value={editing.title_en}
              onChange={(e) => setEditing({ ...editing, title_en: e.target.value })}
              dir="ltr"
              required
            />
            <AdminTextarea
              label="Description (AR)"
              value={editing.description_ar}
              onChange={(e) => setEditing({ ...editing, description_ar: e.target.value })}
              dir="rtl"
            />
            <AdminTextarea
              label="Description (EN)"
              value={editing.description_en}
              onChange={(e) => setEditing({ ...editing, description_en: e.target.value })}
              dir="ltr"
            />
            <AdminSelect
              label={dict.categoryLabel}
              value={editing.category}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  category: normalizeServiceCategory(e.target.value),
                })
              }
              options={[
                { value: 'recreation', label: dict.categoryRecreation },
                { value: 'amenity', label: dict.categoryAmenity },
                { value: 'service', label: dict.categoryService },
              ]}
            />
            <AdminSelect
              label="Icon"
              value={editing.icon_name}
              onChange={(e) => setEditing({ ...editing, icon_name: e.target.value })}
              options={SERVICE_ICON_OPTIONS.map((name) => ({ value: name, label: name }))}
            />
            <AdminInput
              label="Sort Order"
              type="number"
              value={editing.sort_order}
              onChange={(e) =>
                setEditing({ ...editing, sort_order: Number(e.target.value) || 0 })
              }
              dir="ltr"
            />
            <AdminSelect
              label={dict.activeLabel}
              value={editing.is_active ? '1' : '0'}
              onChange={(e) =>
                setEditing({ ...editing, is_active: e.target.value === '1' })
              }
              options={[
                { value: '1', label: dict.activeLabel },
                { value: '0', label: dict.inactiveLabel },
              ]}
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn-primary mt-5 inline-flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-bold disabled:opacity-70"
          >
            {saving ? dict.saving : dict.save}
          </button>
        </form>
      ) : null}

      <ul className="space-y-3">
        {items.map((item, index) => {
          const category = normalizeServiceCategory(item.category)
          const active = isServiceActive(item)
          return (
            <li
              key={item.id}
              className={`glass flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5 ${
                active ? '' : 'opacity-65'
              }`}
            >
              <div className="flex min-w-0 items-start gap-3">
                <div className="icon-chip inline-flex rounded-xl p-2.5">
                  <ServiceIcon name={item.icon || item.icon_name} className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-bold text-[var(--text-primary)]">{item.title_ar}</p>
                  <p className="truncate text-sm text-[var(--text-muted)]" dir="ltr">
                    {item.title_en}
                  </p>
                  <p className="mt-1 text-xs text-sky">
                    #{item.sort_order} · {categoryLabel(dict, category)} ·{' '}
                    {active ? dict.activeLabel : dict.inactiveLabel}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void toggleActive(item)}
                  className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-sky/30 bg-sky/10 px-3 text-xs font-semibold text-sky"
                >
                  {active ? <Eye size={14} /> : <EyeOff size={14} />}
                  {active ? dict.activeLabel : dict.inactiveLabel}
                </button>
                <button
                  type="button"
                  onClick={() => void swapOrder(index, -1)}
                  disabled={index === 0}
                  className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-[var(--glass-border)] px-3 text-xs font-semibold disabled:opacity-40"
                >
                  <ArrowUp size={14} /> {dict.reorderUp}
                </button>
                <button
                  type="button"
                  onClick={() => void swapOrder(index, 1)}
                  disabled={index === items.length - 1}
                  className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-[var(--glass-border)] px-3 text-xs font-semibold disabled:opacity-40"
                >
                  <ArrowDown size={14} /> {dict.reorderDown}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-sky/30 bg-sky/10 px-3 text-xs font-semibold text-sky"
                >
                  <Pencil size={14} /> {dict.edit}
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(item.id)}
                  className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-red-400/30 bg-red-500/10 px-3 text-xs font-semibold text-red-400"
                >
                  <Trash2 size={14} /> {dict.delete}
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default ServicesTab
