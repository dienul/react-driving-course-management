import { CalendarClockIcon } from 'lucide-react'

import { PortalDashboard } from '@/components/shared/portal-dashboard'
import { trainerNavigation } from '@/constants/navigation'

export function TrainerDashboardPage() {
  return (
    <PortalDashboard
      roleLabel="Portal Trainer"
      description="Atur agenda mengajar, waktu tersedia, dan pendampingan siswa dari satu tempat."
      featuredIcon={CalendarClockIcon}
      featuredLabel="Agenda mengajar Anda tersusun lebih rapi."
      items={trainerNavigation.mobileItems.slice(1)}
    />
  )
}
