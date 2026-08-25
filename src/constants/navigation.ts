import {
  BadgeCheckIcon,
  BookOpenCheckIcon,
  CalendarCheckIcon,
  CalendarClockIcon,
  ChartNoAxesCombinedIcon,
  CircleUserRoundIcon,
  ClipboardListIcon,
  FileTextIcon,
  GraduationCapIcon,
  HouseIcon,
  LayoutDashboardIcon,
  MoreHorizontalIcon,
  PackageIcon,
  Settings2Icon,
  StarIcon,
  UserRoundCogIcon,
  UsersRoundIcon,
  WalletCardsIcon,
} from 'lucide-react'

import {
  adminRoutes,
  studentRoutes,
  trainerRoutes,
} from '@/constants/routes'
import type {
  NavigationGroup,
  NavigationItem,
  PortalNavigationConfig,
} from '@/types/navigation'

const studentDashboardItem = {
  label: 'Dashboard',
  shortLabel: 'Home',
  path: studentRoutes.dashboard,
  icon: HouseIcon,
  description: 'Ringkasan perjalanan belajar mengemudi Anda.',
} satisfies NavigationItem

const studentScheduleItem = {
  label: 'Jadwal',
  path: studentRoutes.schedule,
  icon: CalendarClockIcon,
  matchPaths: [studentRoutes.trainingSessions],
  description: 'Atur dan lihat jadwal latihan mengemudi.',
} satisfies NavigationItem

const studentCourseItem = {
  label: 'Course',
  path: studentRoutes.course,
  icon: BookOpenCheckIcon,
  matchPaths: [
    studentRoutes.packages,
    studentRoutes.checkout,
    studentRoutes.payments,
  ],
  description: 'Lihat paket dan course yang sedang Anda ikuti.',
} satisfies NavigationItem

const studentProgressItem = {
  label: 'Progress',
  path: studentRoutes.progress,
  icon: ChartNoAxesCombinedIcon,
  description: 'Pantau perkembangan kemampuan mengemudi.',
} satisfies NavigationItem

const studentProfileItem = {
  label: 'Akun',
  path: studentRoutes.profile,
  icon: CircleUserRoundIcon,
  matchPaths: [studentRoutes.invoices, studentRoutes.certificates],
  description: 'Kelola profil dan dokumen pembelajaran Anda.',
} satisfies NavigationItem

export const studentNavigation = {
  role: 'STUDENT',
  label: 'Portal Siswa',
  profilePath: studentRoutes.profile,
  mobileItems: [
    studentDashboardItem,
    studentScheduleItem,
    studentCourseItem,
    studentProgressItem,
    studentProfileItem,
  ],
  desktopGroups: [
    {
      id: 'learning',
      label: 'Pembelajaran',
      items: [
        studentDashboardItem,
        studentScheduleItem,
        studentCourseItem,
        studentProgressItem,
      ],
    },
    {
      id: 'documents',
      label: 'Dokumen',
      items: [
        {
          label: 'Invoice',
          path: studentRoutes.invoices,
          icon: FileTextIcon,
          description: 'Lihat dokumen pembayaran course Anda.',
        },
        {
          label: 'Sertifikat',
          path: studentRoutes.certificates,
          icon: BadgeCheckIcon,
          description: 'Temukan sertifikat kursus yang telah diterbitkan.',
        },
      ],
    },
    {
      id: 'account',
      label: 'Akun',
      items: [studentProfileItem],
    },
  ],
} satisfies PortalNavigationConfig

const trainerDashboardItem = {
  label: 'Dashboard',
  shortLabel: 'Home',
  path: trainerRoutes.dashboard,
  icon: HouseIcon,
  description: 'Ringkasan agenda mengajar Anda.',
} satisfies NavigationItem

const trainerScheduleItem = {
  label: 'Jadwal',
  path: trainerRoutes.schedule,
  icon: CalendarClockIcon,
  description: 'Lihat agenda dan sesi latihan siswa.',
} satisfies NavigationItem

const trainerAvailabilityItem = {
  label: 'Ketersediaan',
  shortLabel: 'Availability',
  path: trainerRoutes.availability,
  icon: CalendarCheckIcon,
  description: 'Atur waktu yang tersedia untuk melatih.',
} satisfies NavigationItem

const trainerReviewsItem = {
  label: 'Review',
  path: trainerRoutes.reviews,
  icon: StarIcon,
  description: 'Lihat ulasan yang diberikan siswa.',
} satisfies NavigationItem

const trainerProfileItem = {
  label: 'Akun',
  path: trainerRoutes.profile,
  icon: CircleUserRoundIcon,
  description: 'Kelola informasi akun trainer.',
} satisfies NavigationItem

export const trainerNavigation = {
  role: 'TRAINER',
  label: 'Portal Trainer',
  profilePath: trainerRoutes.profile,
  mobileItems: [
    trainerDashboardItem,
    trainerScheduleItem,
    trainerAvailabilityItem,
    trainerReviewsItem,
    trainerProfileItem,
  ],
  desktopGroups: [
    {
      id: 'teaching',
      label: 'Aktivitas Mengajar',
      items: [
        trainerDashboardItem,
        trainerScheduleItem,
        trainerAvailabilityItem,
      ],
    },
    {
      id: 'account',
      label: 'Akun',
      items: [trainerReviewsItem, trainerProfileItem],
    },
  ],
} satisfies PortalNavigationConfig

const adminDashboardItem = {
  label: 'Dashboard',
  path: adminRoutes.dashboard,
  icon: LayoutDashboardIcon,
  description: 'Ringkasan operasional kursus mengemudi.',
} satisfies NavigationItem

export const adminPeopleItems = [
  {
    label: 'Siswa',
    path: adminRoutes.students,
    icon: GraduationCapIcon,
    description: 'Kelola data dan status akun siswa.',
  },
  {
    label: 'Trainer',
    path: adminRoutes.trainers,
    icon: UsersRoundIcon,
    description: 'Kelola instruktur dan data akun trainer.',
  },
] satisfies NavigationItem[]

export const adminOperationsItems = [
  {
    label: 'Paket Kursus',
    path: adminRoutes.packages,
    icon: PackageIcon,
    description: 'Kelola pilihan paket belajar mengemudi.',
  },
  {
    label: 'Kurikulum',
    path: adminRoutes.curriculum,
    icon: BookOpenCheckIcon,
    description: 'Kelola materi dan submateri pembelajaran.',
  },
  {
    label: 'Ketersediaan',
    path: adminRoutes.availability,
    icon: CalendarCheckIcon,
    description: 'Tinjau dan publikasikan jadwal trainer.',
  },
  {
    label: 'Sesi Latihan',
    path: adminRoutes.trainingSessions,
    icon: CalendarClockIcon,
    description: 'Pantau sesi latihan siswa dan trainer.',
  },
  {
    label: 'Enrollment',
    path: adminRoutes.enrollments,
    icon: ClipboardListIcon,
    description: 'Pantau pendaftaran siswa pada paket kursus.',
  },
] satisfies NavigationItem[]

export const adminFinanceItems = [
  {
    label: 'Pembayaran',
    path: adminRoutes.payments,
    icon: WalletCardsIcon,
    description: 'Pantau transaksi pembayaran siswa.',
  },
  {
    label: 'Invoice',
    path: adminRoutes.invoices,
    icon: FileTextIcon,
    description: 'Lihat dokumen invoice yang diterbitkan.',
  },
] satisfies NavigationItem[]

export const adminMoreItems = [
  {
    label: 'Review',
    path: adminRoutes.reviews,
    icon: StarIcon,
    description: 'Pantau ulasan siswa terhadap trainer.',
  },
  {
    label: 'Sertifikat',
    path: adminRoutes.certificates,
    icon: BadgeCheckIcon,
    description: 'Lihat sertifikat kursus yang telah diterbitkan.',
  },
  {
    label: 'Profil',
    path: adminRoutes.profile,
    icon: UserRoundCogIcon,
    description: 'Kelola informasi akun administrator.',
  },
] satisfies NavigationItem[]

export const adminDesktopGroups = [
  {
    id: 'overview',
    label: 'Ringkasan',
    items: [adminDashboardItem],
  },
  {
    id: 'people',
    label: 'People',
    items: adminPeopleItems,
  },
  {
    id: 'operations',
    label: 'Operations',
    items: adminOperationsItems,
  },
  {
    id: 'finance',
    label: 'Finance',
    items: adminFinanceItems,
  },
  {
    id: 'monitoring',
    label: 'Monitoring',
    items: adminMoreItems,
  },
] satisfies NavigationGroup[]

export const adminMobileItems = [
  adminDashboardItem,
  {
    label: 'People',
    path: adminRoutes.people,
    icon: UsersRoundIcon,
    matchPaths: adminPeopleItems.map((item) => item.path),
    description: 'Kelola data siswa dan trainer.',
  },
  {
    label: 'Operations',
    path: adminRoutes.operations,
    icon: Settings2Icon,
    matchPaths: adminOperationsItems.map((item) => item.path),
    description: 'Kelola kegiatan operasional kursus.',
  },
  {
    label: 'Finance',
    path: adminRoutes.finance,
    icon: WalletCardsIcon,
    matchPaths: adminFinanceItems.map((item) => item.path),
    description: 'Pantau pembayaran dan invoice.',
  },
  {
    label: 'More',
    path: adminRoutes.more,
    icon: MoreHorizontalIcon,
    matchPaths: adminMoreItems.map((item) => item.path),
    description: 'Buka menu review, sertifikat, dan akun.',
  },
] satisfies NavigationItem[]

export const adminNavigation = {
  role: 'ADMIN',
  label: 'Portal Admin',
  profilePath: adminRoutes.profile,
  mobileItems: adminMobileItems,
  desktopGroups: adminDesktopGroups,
} satisfies PortalNavigationConfig

export const portalNavigationByRole = {
  STUDENT: studentNavigation,
  TRAINER: trainerNavigation,
  ADMIN: adminNavigation,
} as const
