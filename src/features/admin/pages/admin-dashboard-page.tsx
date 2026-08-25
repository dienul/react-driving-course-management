import { LayoutDashboardIcon } from 'lucide-react'

import { PortalDashboard } from '@/components/shared/portal-dashboard'
import { adminMobileItems } from '@/constants/navigation'

export function AdminDashboardPage() {
  return (
    <PortalDashboard
      roleLabel="Portal Admin"
      description="Pantau pengelolaan pengguna, operasional kursus, dan administrasi keuangan."
      featuredIcon={LayoutDashboardIcon}
      featuredLabel="Seluruh area operasional dalam satu dashboard."
      items={adminMobileItems.slice(1)}
    />
  )
}
