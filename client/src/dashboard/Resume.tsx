import { useMemo, useState } from "react";
import { Award, BriefcaseBusiness, FolderKanban, GraduationCap, Sparkles } from "lucide-react";
import {
  CertificationsStep,
  EducationStep,
  ExperienceStep,
  ProjectsStep,
  SkillsStep,
} from "@/components/resume";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const MOCK_PROFILE_ID = "1";

const STEPS = [
  { key: "skills", label: "Skills", icon: Sparkles },
  { key: "education", label: "Education", icon: GraduationCap },
  { key: "experience", label: "Experience", icon: BriefcaseBusiness },
  { key: "projects", label: "Projects", icon: FolderKanban },
  { key: "certifications", label: "Certifications", icon: Award },
] as const;

export default function ResumePage() {
  const [activeStep, setActiveStep] = useState(0);
  const currentStep = STEPS[activeStep];

  const progress = useMemo(
    () => Math.round(((activeStep + 1) / STEPS.length) * 100),
    [activeStep],
  );

  const goBack = () => setActiveStep((step) => Math.max(0, step - 1));
  const goNext = () => setActiveStep((step) => Math.min(STEPS.length - 1, step + 1));

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:px-8">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <Badge variant="outline" className="mb-3">
            Resume builder
          </Badge>
          <h1 className="text-2xl font-bold tracking-tight">Build your resume</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Add the details that power your generated resume, section by section.
          </p>
        </div>
        <div className="min-w-40">
          <div className="mb-1 flex justify-between text-xs text-muted-foreground">
            <span>Progress</span>
            <span>{progress}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>

      <Separator className="mb-6" />

      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <nav className="grid gap-2">
            {STEPS.map(({ icon: Icon, label }, index) => {
              const active = index === activeStep;
              const complete = index < activeStep;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setActiveStep(index)}
                  className={cn(
                    "flex h-11 items-center gap-3 rounded-lg border px-3 text-left text-sm transition-colors",
                    active
                      ? "border-primary/30 bg-primary/10 text-primary"
                      : "border-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-7 items-center justify-center rounded-md bg-muted text-muted-foreground",
                      (active || complete) && "bg-primary text-primary-foreground",
                    )}
                  >
                    <Icon size={14} />
                  </span>
                  <span className="font-medium">{label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        <section aria-label={currentStep.label}>
          {activeStep === 0 && <SkillsStep isFirst onBack={goBack} onNext={goNext} />}
          {activeStep === 1 && <EducationStep profileId={MOCK_PROFILE_ID} onBack={goBack} onNext={goNext} />}
          {activeStep === 2 && <ExperienceStep profileId={MOCK_PROFILE_ID} onBack={goBack} onNext={goNext} />}
          {activeStep === 3 && <ProjectsStep profileId={MOCK_PROFILE_ID} onBack={goBack} onNext={goNext} />}
          {activeStep === 4 && (
            <CertificationsStep isLast profileId={MOCK_PROFILE_ID} onBack={goBack} onNext={goNext} />
          )}
        </section>
      </div>
    </div>
  );
}
