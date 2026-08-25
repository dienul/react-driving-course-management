import { GraduationCapIcon } from 'lucide-react'

import { PortalDashboard } from '@/components/shared/portal-dashboard'
import { studentNavigation } from '@/constants/navigation'

export function StudentDashboardPage() {
  return (
    <PortalDashboard
      roleLabel="Portal Siswa"
      description="Semua yang Anda perlukan untuk mengatur perjalanan belajar mengemudi ada di sini."
      featuredIcon={GraduationCapIcon}
      featuredLabel="Siap melanjutkan perjalanan belajar Anda."
      items={studentNavigation.mobileItems.slice(1)}
    />
  )
}
