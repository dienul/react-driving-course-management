import {
  AwardIcon,
  BadgeCheckIcon,
  CalendarDaysIcon,
  Clock3Icon,
  ShieldCheckIcon,
} from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'

import { skillLevelLabels } from '@/constants/status'
import type { StudentCertificate } from '@/features/student/types/progress'
import { formatDate } from '@/lib/format'

export function CertificateView({
  certificate,
}: {
  certificate: StudentCertificate
}) {
  const reducedMotion = useReducedMotion()

  return (
    <motion.article
      aria-label={`Sertifikat ${certificate.certificate_number}`}
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.3 }}
      className="relative overflow-hidden rounded-3xl border border-primary/20 bg-surface p-4 shadow-xl shadow-primary/8 sm:p-7"
    >
      <div className="pointer-events-none absolute -top-20 -right-16 size-56 rounded-full bg-primary/8 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 size-48 rounded-full bg-accent/15 blur-3xl" />

      <div className="relative rounded-2xl border border-primary/15 px-5 py-8 text-center sm:px-10 sm:py-11">
        <span className="mx-auto flex size-16 items-center justify-center rounded-3xl bg-secondary text-primary">
          <AwardIcon className="size-8" aria-hidden="true" />
        </span>
        <p className="mt-6 text-xs font-bold tracking-[0.24em] text-primary uppercase">
          Sertifikat kelulusan
        </p>
        <h2 className="mt-4 text-xl font-extrabold tracking-tight sm:text-3xl">
          {certificate.student.name}
        </h2>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">
          Telah menyelesaikan program kursus mengemudi
        </p>
        <p className="mt-2 text-lg font-bold text-primary sm:text-xl">
          {certificate.enrollment.package_name}
        </p>

        <dl className="mt-8 grid gap-3 text-left sm:grid-cols-2">
          {[
            { icon: Clock3Icon, label: 'Durasi pelatihan', value: `${certificate.enrollment.total_hours} jam latihan` },
            { icon: BadgeCheckIcon, label: 'Skor kemampuan', value: `${certificate.skill_score}%` },
            { icon: ShieldCheckIcon, label: 'Level kemampuan', value: skillLevelLabels[certificate.skill_level] },
            { icon: CalendarDaysIcon, label: 'Tanggal terbit', value: formatDate(certificate.issued_at) },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-start gap-3 rounded-xl bg-muted/45 p-4">
              <Icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="mt-1 text-sm font-bold">{value}</dd>
              </div>
            </div>
          ))}
        </dl>

        <div className="mt-8 border-t border-primary/10 pt-5">
          <p className="text-xs text-muted-foreground">Nomor sertifikat</p>
          <p className="mt-2 text-sm font-bold break-all tracking-wide">
            {certificate.certificate_number}
          </p>
        </div>
      </div>
    </motion.article>
  )
}
