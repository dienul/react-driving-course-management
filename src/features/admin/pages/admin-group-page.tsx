import {
  ArrowRightIcon,
  CircleCheckIcon,
  type LucideIcon,
  MoreHorizontalIcon,
  Settings2Icon,
  UsersRoundIcon,
  WalletCardsIcon,
} from 'lucide-react'
import { Link } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import {
  adminFinanceItems,
  adminMoreItems,
  adminOperationsItems,
  adminPeopleItems,
} from '@/constants/navigation'
import { LogoutButton } from '@/features/auth/components/logout-button'
import type { NavigationItem } from '@/types/navigation'

type AdminGroupKey = 'people' | 'operations' | 'finance' | 'more'

const adminGroupContent: Record<
  AdminGroupKey,
  {
    description: string
    icon: LucideIcon
    items: readonly NavigationItem[]
    title: string
  }
> = {
  people: {
    title: 'People',
    description: 'Kelola akun siswa dan trainer dari satu kelompok menu.',
    icon: UsersRoundIcon,
    items: adminPeopleItems,
  },
  operations: {
    title: 'Operations',
    description: 'Buka pengelolaan paket, kurikulum, jadwal, dan sesi latihan.',
    icon: Settings2Icon,
    items: adminOperationsItems,
  },
  finance: {
    title: 'Finance',
    description: 'Pantau pembayaran dan invoice kursus mengemudi.',
    icon: WalletCardsIcon,
    items: adminFinanceItems,
  },
  more: {
    title: 'More',
    description: 'Akses monitoring, dokumen, pengaturan akun, dan logout.',
    icon: MoreHorizontalIcon,
    items: adminMoreItems,
  },
}

interface AdminGroupPageProps {
  group: AdminGroupKey
}

export function AdminGroupPage({ group }: AdminGroupPageProps) {
  const content = adminGroupContent[group]
  const Icon = content.icon

  return (
    <PageTransition>
      <Badge variant="secondary">
        <Icon aria-hidden="true" />
        Menu administrasi
      </Badge>

      <h1 className="mt-4 text-2xl font-extrabold tracking-tight md:text-3xl">
        {content.title}
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
        {content.description}
      </p>

      <div className="mt-7 grid gap-4 md:grid-cols-2">
        {content.items.map((item) => {
          const ItemIcon = item.icon

          return (
            <Link
              key={item.path}
              to={item.path}
              className="group rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              <Card className="h-full gap-0 py-0 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-lg hover:shadow-primary/5">
                <CardContent className="flex items-start gap-4 px-5 py-5">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
                    <ItemIcon className="size-5" aria-hidden="true" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h2 className="text-sm font-bold">{item.label}</h2>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      {item.description}
                    </p>
                  </div>

                  <ArrowRightIcon
                    className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary"
                    aria-hidden="true"
                  />
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      {group === 'more' ? (
        <Card className="mt-6 gap-0 py-0">
          <CardContent className="flex flex-col items-start justify-between gap-4 px-5 py-5 sm:flex-row sm:items-center">
            <div>
              <p className="inline-flex items-center gap-2 text-sm font-bold">
                <CircleCheckIcon
                  className="size-4 text-success"
                  aria-hidden="true"
                />
                Sesi administrator aktif
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Keluar jika sudah selesai menggunakan akun ini.
              </p>
            </div>

            <LogoutButton />
          </CardContent>
        </Card>
      ) : null}
    </PageTransition>
  )
}
