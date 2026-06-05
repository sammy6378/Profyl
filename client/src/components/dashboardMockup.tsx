import { cn } from '@/lib/utils';
import {  FileText,
  LayoutDashboard,
  Mail,  BarChart3,  User,
  Briefcase} from 'lucide-react';
import { Badge } from './ui/badge';





const stats = [
  { value: "4", label: "Resumes", className: "text-profyl-violet" },
  { value: "12", label: "Applications", className: "text-profyl-teal" },
  { value: "3", label: "Interviews", className: "text-profyl-amber" },
  { value: "247", label: "CV views", className: "text-profyl-ink" },
];

const recentApplications = [
  {
    role: "Senior Frontend Engineer",
    company: "Stripe",
    date: "May 28",
    status: "Interview",
    variant: "amber" as const,
  },
  {
    role: "Product Designer",
    company: "Linear",
    date: "May 15",
    status: "Applied",
    variant: "blue" as const,
  },
  {
    role: "UX Engineer",
    company: "Vercel",
    date: "May 10",
    status: "Offer",
    variant: "teal" as const,
  },
];

export const DashboardMockup = () => {
  const sideNav = [
    [LayoutDashboard, "Dashboard", true],
    [FileText, "Resumes", false],
    [Mail, "Cover letters", false],
    [Briefcase, "Applications", false],
    [BarChart3, "Analytics", false],
    [User, "Profile", false],
  ] as const

  return (
    <div className="mx-auto mt-16 w-full max-w-4xl animate-in fade-in-0 slide-in-from-bottom-6 duration-700">
      <div className="overflow-hidden rounded-2xl border bg-white shadow-[0_26px_80px_rgb(108_99_255/0.14)]">
        <div className="flex items-center gap-2 bg-profyl-ink px-4 py-3">
          <span className="size-2.5 rounded-full bg-red-400" />
          <span className="size-2.5 rounded-full bg-amber-300" />
          <span className="size-2.5 rounded-full bg-emerald-400" />
          <span className="ml-3 w-full max-w-xs rounded-md bg-white/10 px-3 py-1 text-center font-mono text-xs text-white/50">
            profyl.io/dashboard
          </span>
        </div>
        <div className="grid min-h-90 md:grid-cols-[210px_1fr]">
          <aside className="hidden border-r bg-background p-4 md:block">
            <div className="mb-5 px-2 text-base font-black">
              prof<span className="text-profyl-violet">yl</span>
            </div>
            <div className="space-y-1">
              {sideNav.map(([Icon, label, active]) => (
                <div
                  key={label}
                  className={cn(
                    "flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground",
                    active && "bg-profyl-violet/10 font-medium text-profyl-violet"
                  )}
                >
                  <Icon className="size-4" />
                  {label}
                </div>
              ))}
            </div>
          </aside>
          <div className="p-5">
            <h3 className="mb-4 text-lg font-bold">
              Good morning, <span className="text-profyl-violet">Alex</span>
            </h3>
            <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-lg border bg-background px-3 py-2"
                >
                  <div className={cn("text-2xl font-black", stat.className)}>
                    {stat.value}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Recent applications
            </div>
            <div className="space-y-2">
              {recentApplications.map((item) => (
                <div
                  key={item.role}
                  className="flex items-center justify-between gap-3 rounded-lg border bg-background px-3 py-3"
                >
                  <div>
                    <div className="text-sm font-semibold">{item.role}</div>
                    <div className="text-xs text-muted-foreground">
                      {item.company} - {item.date}
                    </div>
                  </div>
                  <Badge variant={item.variant}>{item.status}</Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}