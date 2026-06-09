/**
 * ResumePage.tsx  — the data-entry stepper
 * Drop-in replacement. Only change: goNext fires the ResumeReadyDialog
 * when the user finishes the last step.
 */
import { useMemo, useState } from "react";
import {
  Award,
  BriefcaseBusiness,
  FolderKanban,
  GraduationCap,
  Sparkles,
} from "lucide-react";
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
import { useProfileByAuthIdQuery } from "@/api/services/profile.s";
import { useAuthStore } from "@/api/store/store";
import { ResumeReadyDialog } from "@/components/Resumedialog";

const STEPS = [
  { key: "skills", label: "Skills", icon: Sparkles },
  { key: "education", label: "Education", icon: GraduationCap },
  { key: "experience", label: "Experience", icon: BriefcaseBusiness },
  { key: "projects", label: "Projects", icon: FolderKanban },
  { key: "certifications", label: "Certifications", icon: Award },
] as const;

export default function ResumePage() {
  const [activeStep, setActiveStep] = useState(0);
  const [showResumeReady, setShowResumeReady] = useState(false); // ← new

  const user = useAuthStore((state) => state.user);
  const {
    data: profile,
    isLoading,
    isError,
  } = useProfileByAuthIdQuery(user?.userId, { enabled: Boolean(user?.userId) });
  const profileId = profile?.id;

  const currentStep = STEPS[activeStep];
  const progress = useMemo(
    () => Math.round(((activeStep + 1) / STEPS.length) * 100),
    [activeStep],
  );

  const goBack = () => setActiveStep((s) => Math.max(0, s - 1));

  // ← key change: open dialog instead of clamping on the last step
  const goNext = () => {
    if (activeStep === STEPS.length - 1) {
      setShowResumeReady(true);
    } else {
      setActiveStep((s) => Math.min(STEPS.length - 1, s + 1));
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8 md:px-8">
        <div className="flex items-center justify-center min-h-100">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto" />
            <p className="mt-4 text-muted-foreground">Loading your profile…</p>
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8 md:px-8">
        <div className="flex items-center justify-center min-h-100">
          <div className="text-center">
            <p className="text-destructive">Failed to load profile.</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 text-sm text-primary hover:underline"
            >
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!profileId) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8 md:px-8">
        <div className="flex items-center justify-center min-h-100">
          <div className="text-center">
            <p className="text-muted-foreground">Profile not found.</p>
            <button
              onClick={() => (window.location.href = "/dashboard/profile")}
              className="mt-4 text-sm text-primary hover:underline"
            >
              Set up your profile first
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="mx-auto max-w-5xl px-4 py-8 md:px-8">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <Badge variant="outline" className="mb-3">
              Resume builder
            </Badge>
            <h1 className="text-2xl font-bold tracking-tight">
              Build your resume
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Add the details that power your resume, section by section.
            </p>
          </div>
          <div className="min-w-40">
            <div className="mb-1 flex justify-between text-xs text-muted-foreground">
              <span>Progress</span>
              <span>{progress}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        <Separator className="mb-6" />

        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
          {/* Sidebar nav */}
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
                        (active || complete) &&
                          "bg-primary text-primary-foreground",
                      )}
                    >
                      <Icon size={14} />
                    </span>
                    <span className="font-medium">{label}</span>
                    {complete && (
                      <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary opacity-60" />
                    )}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Step content */}
          <section aria-label={currentStep.label}>
            {activeStep === 0 && (
              <SkillsStep isFirst onBack={goBack} onNext={goNext} />
            )}
            {activeStep === 1 && (
              <EducationStep
                profileId={profileId}
                onBack={goBack}
                onNext={goNext}
              />
            )}
            {activeStep === 2 && (
              <ExperienceStep
                profileId={profileId}
                onBack={goBack}
                onNext={goNext}
              />
            )}
            {activeStep === 3 && (
              <ProjectsStep
                profileId={profileId}
                onBack={goBack}
                onNext={goNext}
              />
            )}
            {activeStep === 4 && (
              <CertificationsStep
                isLast
                profileId={profileId}
                onBack={goBack}
                onNext={goNext}
              />
            )}
          </section>
        </div>
      </div>

      {/* Post-stepper dialog */}
      <ResumeReadyDialog
        open={showResumeReady}
        onOpenChange={setShowResumeReady}
      />
    </>
  );
}
