import { BookOpenCheckIcon, ChevronDownIcon } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'
import { SkillStatusBadge } from '@/features/student/components/skill-status-badge'
import type { StudentSkill } from '@/features/student/types/progress'
import { formatDate } from '@/lib/format'

interface MaterialGroup {
  id: number
  name: string
  skills: StudentSkill[]
}

export function SkillMaterialAccordion({ skills }: { skills: StudentSkill[] }) {
  const groups = new Map<number, MaterialGroup>()

  for (const skill of skills) {
    const existing = groups.get(skill.material_id)
    if (existing) existing.skills.push(skill)
    else {
      groups.set(skill.material_id, {
        id: skill.material_id,
        name: skill.material_name,
        skills: [skill],
      })
    }
  }

  return (
    <div className="space-y-3">
      {[...groups.values()].map((group, index) => {
        const mastered = group.skills.filter(
          (skill) => skill.skill_status === 'MASTERED',
        ).length

        return (
          <Card key={group.id} className="gap-0 py-0">
            <details className="group" open={index === 0}>
              <summary className="flex min-h-18 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden">
                <span className="flex min-w-0 items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                    <BookOpenCheckIcon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold">{group.name}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {mastered} dari {group.skills.length} kemampuan dikuasai
                    </span>
                  </span>
                </span>
                <ChevronDownIcon
                  className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>

              <CardContent className="border-t px-5 pt-4 pb-5">
                <ul className="space-y-3">
                  {group.skills.map((skill) => (
                    <li
                      key={skill.sub_material_id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-muted/45 px-4 py-3"
                    >
                      <div>
                        <p className="text-sm font-semibold">
                          {skill.sub_material_name}
                        </p>
                        {skill.assessed_at ? (
                          <p className="mt-1 text-xs text-muted-foreground">
                            Terakhir dinilai {formatDate(skill.assessed_at)}
                          </p>
                        ) : null}
                      </div>
                      <SkillStatusBadge status={skill.skill_status} />
                    </li>
                  ))}
                </ul>
              </CardContent>
            </details>
          </Card>
        )
      })}
    </div>
  )
}
