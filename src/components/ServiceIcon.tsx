import {
  AirVent,
  Armchair,
  Baby,
  Bath,
  BedDouble,
  BriefcaseBusiness,
  Building2,
  Car,
  Cctv,
  CircleDot,
  Coffee,
  ConciergeBell,
  Flame,
  Flower2,
  Footprints,
  LandPlot,
  Shield,
  ShowerHead,
  Sparkles,
  SunMedium,
  Trees,
  Trophy,
  Users,
  UtensilsCrossed,
  Volleyball,
  Waves,
  Wifi,
  type LucideIcon,
} from 'lucide-react'
import type { FC } from 'react'

const iconMap: Record<string, LucideIcon> = {
  waves: Waves,
  flame: Flame,
  coffee: Coffee,
  bath: Bath,
  sparkles: Sparkles,
  car: Car,
  shield: Shield,
  building2: Building2,
  utensilscrossed: UtensilsCrossed,
  beddouble: BedDouble,
  wifi: Wifi,
  conciergebell: ConciergeBell,
  users: Users,
  airvent: AirVent,
  showerhead: ShowerHead,
  cctv: Cctv,
  trophy: Trophy,
  circledot: CircleDot,
  volleyball: Volleyball,
  footprints: Footprints,
  trees: Trees,
  baby: Baby,
  armchair: Armchair,
  flower2: Flower2,
  sunmedium: SunMedium,
  briefcasebusiness: BriefcaseBusiness,
  landplot: LandPlot,
}

export const SERVICE_ICON_OPTIONS = [
  'Waves',
  'Flame',
  'Coffee',
  'Bath',
  'Sparkles',
  'Car',
  'Shield',
  'Building2',
  'UtensilsCrossed',
  'BedDouble',
  'Wifi',
  'ConciergeBell',
  'Users',
  'AirVent',
  'ShowerHead',
  'Cctv',
  'Trophy',
  'CircleDot',
  'Volleyball',
  'Footprints',
  'Trees',
  'Baby',
  'Armchair',
  'Flower2',
  'SunMedium',
  'BriefcaseBusiness',
  'LandPlot',
] as const

export type ServiceIconName = (typeof SERVICE_ICON_OPTIONS)[number]

interface ServiceIconProps {
  name?: string | null
  className?: string
  size?: number
}

const ServiceIcon: FC<ServiceIconProps> = ({
  name,
  className = 'h-6 w-6',
  size,
}) => {
  const key = (name ?? '').trim().toLowerCase()
  const Icon = iconMap[key] ?? Sparkles
  return <Icon className={className} size={size} aria-hidden="true" />
}

export default ServiceIcon
