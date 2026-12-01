import type { ServiceRow } from '../types'

export type ServiceCategory = 'recreation' | 'service' | 'amenity'

export function normalizeServiceCategory(
  value: string | null | undefined,
): ServiceCategory {
  const key = (value ?? '').trim().toLowerCase()
  if (key === 'service' || key === 'services') return 'service'
  if (key === 'amenity' || key === 'amenities' || key === 'facility' || key === 'facilities') {
    return 'amenity'
  }
  return 'recreation'
}

export function isServiceActive(row: Pick<ServiceRow, 'is_active'>): boolean {
  return row.is_active !== false
}

export function withNormalizedCategory(row: ServiceRow): ServiceRow {
  return {
    ...row,
    category: normalizeServiceCategory(row.category),
    is_active: isServiceActive(row),
  }
}

export function filterServicesByCategory(
  services: ServiceRow[],
  category: ServiceCategory,
  options?: { activeOnly?: boolean },
): ServiceRow[] {
  const activeOnly = options?.activeOnly ?? false
  return services
    .map(withNormalizedCategory)
    .filter((item) => item.category === category)
    .filter((item) => (activeOnly ? isServiceActive(item) : true))
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
}
