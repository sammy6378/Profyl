/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm, useWatch } from "react-hook-form";
import { cn } from "@/lib/utils";

// ── Services ─────────────────────────────────────────────────────────────────
import {
  useResumeQuery,
  useCreateResumeMutation,
  useUpdateResumeMutation,
  type CreateResumePayload,
  type UpdateResumePayload,
  resumeService,
} from "@/api/services/resume.s";
import { useProfileByAuthIdQuery } from "@/api/services/profile.s";
import { useAuthStore } from "@/api/store/store";
import { useExperienceQuery } from "@/api/services/experience.s";
import { useEducationQuery } from "@/api/services/education.s";
import { useProfileSkillsWithDetails } from "@/api/services/skills.s";
import { useProjectsQuery } from "@/api/services/projects.s";
import { useCertificationsQuery } from "@/api/services/certs.s";

// ── Shadcn ────────────────────────────────────────────────────────────────────
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// ── Icons ─────────────────────────────────────────────────────────────────────
import {
  ChevronLeft,
  Save,
  Download,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Globe,
  Lock,
  ExternalLink,
  CheckCircle2,
  Clock,
  Loader2,
  Eye,
  EyeOff,
  PanelRightClose,
  PanelRightOpen,
} from "lucide-react";
import EditorPanel from "@/components/Editor/EditorPanel";
import { A4Resume } from "@/components/Editor/A4Resume";
import { useToast } from "@/hooks/use-toast";
import { useErrorHandler } from "@/hooks/useErrorHnadler";
import { useSubscriptionDashboardQuery } from "@/api/services/subscription.s";
import { UpgradeModal } from "@/components/upgradeModal";

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60);
}

function autoName(firstName?: string, lastName?: string) {
  const name = [firstName, lastName].filter(Boolean).join(" ") || "My Resume";
  const month = new Date().toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
  return `${name} · ${month}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Form type
// ─────────────────────────────────────────────────────────────────────────────
type ResumeForm = {
  name: string;
  slug: string;
  headline: string;
  summary_override: string;
  visibility: "PUBLIC" | "PRIVATE";
};

// ─────────────────────────────────────────────────────────────────────────────
// Autosave hook
// ─────────────────────────────────────────────────────────────────────────────
type SaveStatus = "idle" | "saving" | "saved" | "error";

function useAutosave(
  resumeId: string | undefined,
  values: ResumeForm,
  enabled: boolean,
) {
  const update = useUpdateResumeMutation();
  const [status, setStatus] = useState<SaveStatus>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(1);
  const lastSaved = useRef("");

  const flush = useCallback(
    async (vals: ResumeForm) => {
      if (!resumeId) return;
      setStatus("saving");
      try {
        const payload: UpdateResumePayload = {
          name: vals.name,
          slug: vals.slug,
          headline: vals.headline,
          summary_override: vals.summary_override,
          visibility: vals.visibility,
        };
        await update.mutateAsync({ id: resumeId, payload });
        lastSaved.current = JSON.stringify(vals);
        setStatus("saved");
        setTimeout(() => setStatus("idle"), 2500);
        return true;
      } catch {
        setStatus("error");
        return false;
      }
    },
    [resumeId, update],
  );

  useEffect(() => {
    if (!enabled || !resumeId) return;
    const s = JSON.stringify(values);
    if (s === lastSaved.current) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => flush(values), 2000);
    return () => clearTimeout(timer.current);
  }, [values, enabled, resumeId, flush]);

  return { status, saveNow: () => flush(values) };
}

// ─────────────────────────────────────────────────────────────────────────────
// Save indicator
// ─────────────────────────────────────────────────────────────────────────────
function SaveIndicator({ status }: { status: SaveStatus }) {
  if (status === "idle")
    return (
      <span className="flex items-center gap-1 text-xs text-muted-foreground/60">
        <Clock size={10} /> Autosave on
      </span>
    );
  return (
    <span
      className={cn(
        "flex items-center gap-1.5 text-xs font-medium",
        status === "saving" && "text-muted-foreground",
        status === "saved" && "text-emerald-600 dark:text-emerald-400",
        status === "error" && "text-destructive",
      )}
    >
      {status === "saving" && (
        <>
          <Loader2 size={11} className="animate-spin" />
          Saving…
        </>
      )}
      {status === "saved" && (
        <>
          <CheckCircle2 size={11} />
          Saved
        </>
      )}
      {status === "error" && <>Save failed</>}
    </span>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────────────────────
export default function ResumeEditorPage() {
  const { resumeId } = useParams<{ resumeId?: string }>();
  const isNew = !resumeId || resumeId === "new";
  const navigate = useNavigate();
  const { toast } = useToast();

  const user = useAuthStore((s) => s.user);
  const { data: profile } = useProfileByAuthIdQuery(user?.userId, {
    enabled: Boolean(user?.userId),
  });
  const profileId = profile?.id ?? "";

  // Profile sub-data
  const { data: experienceData = [] } = useExperienceQuery({
    enabled: !!profileId,
  });
  const experience = experienceData.filter(
    (item) => item.profile_id === profileId,
  );

  const { data: educationData = [] } = useEducationQuery({
    enabled: !!profileId,
  });
  const education = educationData.filter(
    (item) => item.profile_id === profileId,
  );

  const { groupedByCategory = {} } = useProfileSkillsWithDetails(profileId);

  const { data: projectsData = [] } = useProjectsQuery({
    enabled: !!profileId,
  });
  const projects = projectsData.filter((item) => item.profile_id === profileId);

  const { data: certificationsData = [] } = useCertificationsQuery({
    enabled: !!profileId,
  });
  const certifications = certificationsData.filter(
    (item) => item.profile_id === profileId,
  );

  // Resume (edit mode)
  const { data: existing, isLoading: resumeLoading } = useResumeQuery(
    isNew ? undefined : resumeId,
    { enabled: !isNew && !!resumeId },
  );

  const { data: subscription } = useSubscriptionDashboardQuery();

  const createMutation = useCreateResumeMutation();

  // UI state
  const [zoom, setZoom] = useState(73);
  const [previewVisible, setPreviewVisible] = useState(true);
  const [editorVisible, setEditorVisible] = useState(true);
  const [selectedItems, setSelectedItems] = useState({
    experience: experience,
    education: education,
    projects: projects,
    certifications: certifications,
    skills: Object.values(groupedByCategory).flat(),
  });
  const { handleError, showUpgradeModal, setShowUpgradeModal } =
    useErrorHandler();

  const groupSelectedSkills = () => {
    return selectedItems.skills.reduce(
      (acc, skill) => {
        const category = skill.category || "Other";
        if (!acc[category]) acc[category] = [];
        acc[category].push(skill);
        return acc;
      },
      {} as Record<string, any[]>,
    );
  };

  const handleSave = async (options?: { silent?: boolean }) => {
    if (!resumeId) return;

    try {
      await resumeService.updateResumeItems(resumeId, {
        skills: selectedItems.skills.map((item, idx) => ({
          id: item.skill_id ?? item.id,
          order: idx + 1,
        })),
        education: selectedItems.education.map((item, idx) => ({
          id: item.id,
          order: idx + 1,
        })),
        experience: selectedItems.experience.map((item, idx) => ({
          id: item.id,
          order: idx + 1,
        })),
        projects: selectedItems.projects.map((item, idx) => ({
          id: item.id,
          order: idx + 1,
        })),
        certifications: selectedItems.certifications.map((item, idx) => ({
          id: item.id,
          order: idx + 1,
        })),
      });

      if (!options?.silent) {
        toast({
          title: "Updated",
          description: "Resume updated",
          variant: "success",
        });
      }
    } catch {
      toast({
        title: "Failed",
        description: "Could not update resume. Try again.",
        variant: "destructive",
      });
    }
  };

  // Form
  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isDirty },
  } = useForm<ResumeForm>({
    defaultValues: {
      name: autoName(profile?.first_name, profile?.last_name),
      slug: slugify(autoName(profile?.first_name, profile?.last_name)),
      headline: profile?.title ?? "",
      summary_override: "",
      visibility: "PRIVATE",
    },
  });

  // When profile loads for new resume, seed name + headline
  useEffect(() => {
    if (isNew && profile) {
      const name = autoName(profile.first_name, profile.last_name);
      reset(
        {
          name,
          slug: slugify(name),
          headline: profile.title ?? "",
          summary_override: "",
          visibility: "PRIVATE",
        },
        { keepDirtyValues: true },
      );
    }
  }, [profile, isNew]); // eslint-disable-line

  // When existing resume loads, populate form
  useEffect(() => {
    if (existing) {
      reset(
        {
          name: existing.name,
          slug: existing.slug,
          headline: existing.headline ?? "",
          summary_override: existing.summary_override ?? "",
          visibility: existing.visibility,
        },
        { keepDirtyValues: true },
      );
    }
  }, [existing]); // eslint-disable-line

  // Add items autosave
  useEffect(() => {
    if (!isNew && resumeId) {
      const timer = setTimeout(() => {
        handleSave({ silent: true });
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [selectedItems, isNew, resumeId]);

  const watchedValues = useWatch({ control }) as ResumeForm;

  // Autosave (edit mode only)
  const { status: saveStatus, saveNow } = useAutosave(
    isNew ? undefined : resumeId,
    watchedValues,
    !isNew && !!resumeId,
  );

  // Create handler
  const handleCreate = async (values: ResumeForm) => {
    if (!profileId) {
      toast({
        title: "Not found",
        description: "Profile not found.",
        variant: "destructive",
      });
      return;
    }
    try {
      const trimmedSummary = values.summary_override.trim();
      const trimmedHeadline = values.headline.trim();
      const created = await createMutation.mutateAsync({
        profile_id: profileId,
        name: values.name.trim(),
        slug: values.slug.trim(),
        headline: trimmedHeadline || undefined,
        summary_override: trimmedSummary,
        visibility: values.visibility,
      } as CreateResumePayload);
      toast({
        title: "Created",
        description: "Resume created",
        variant: "success",
      });
      navigate(`/dashboard/resumes/${created.id}`, { replace: true });
    } catch (err) {
      handleError(err, "create resume");
    }
  };

  const handleItemsChange = (section: string, items: any[]) => {
    setSelectedItems((prev) => ({
      ...prev,
      [section]: items,
    }));
  };

  // Print / download
  const handlePrint = () => {
    const el = document.getElementById("resume-a4");
    if (!el) return;
    const win = window.open("", "_blank");
    if (!win) return;
    win.document
      .write(`<!DOCTYPE html><html><head><title>${watchedValues.name}</title>
      <style>
        *{margin:0;padding:0;box-sizing:border-box}
        body{margin:0}
        @page{size:A4;margin:0}
        @media print{body{-webkit-print-color-adjust:exact}}
      </style></head>
      <body>${el.outerHTML}</body></html>`);
    win.document.close();
    win.focus();
    setTimeout(() => {
      win.print();
      win.close();
    }, 350);
  };

  if (!isNew && resumeLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 size={26} className="animate-spin text-primary" />
      </div>
    );
  }

  return (
    <TooltipProvider delayDuration={0}>
      <div
        className="flex flex-col overflow-hidden"
        style={{ height: "calc(100vh - 64px)" }}
      >
        {/* ── TOP TOOLBAR ─────────────────────────────────────────────────── */}
        <div className="h-12 border-b border-border bg-background flex items-center justify-between px-3 md:px-4 shrink-0 gap-3 z-20">
          {/* Left: back + title */}
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 shrink-0"
                  onClick={() => navigate("/dashboard/resumes")}
                >
                  <ChevronLeft size={16} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Back to resumes</TooltipContent>
            </Tooltip>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold truncate leading-tight max-w-45 md:max-w-75">
                {watchedValues.name || "Untitled resume"}
              </p>
              <div className="flex items-center gap-2 h-3.5">
                {isNew ? (
                  <span className="text-[10px] text-muted-foreground">
                    New resume
                  </span>
                ) : (
                  <SaveIndicator status={saveStatus} />
                )}
              </div>
            </div>
          </div>

          {/* Centre: zoom controls (desktop) */}
          <div className="hidden lg:flex items-center gap-0.5 bg-muted/70 rounded-lg px-1 py-1 shrink-0">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => setZoom((z) => Math.max(40, z - 10))}
                >
                  <ZoomOut size={13} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Zoom out</TooltipContent>
            </Tooltip>

            <span className="text-xs font-mono w-9 text-center text-muted-foreground select-none">
              {zoom}%
            </span>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => setZoom((z) => Math.min(130, z + 10))}
                >
                  <ZoomIn size={13} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Zoom in</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => setZoom(73)}
                >
                  <RotateCcw size={11} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Reset zoom</TooltipContent>
            </Tooltip>
          </div>

          {/* Right: actions */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Visibility badge */}
            <Badge
              variant="outline"
              className={cn(
                "hidden sm:flex items-center gap-1 h-7 text-xs px-2",
                watchedValues.visibility === "PUBLIC"
                  ? "border-primary/30 text-primary bg-primary/5"
                  : "text-muted-foreground",
              )}
            >
              {watchedValues.visibility === "PUBLIC" ? (
                <>
                  <Globe size={10} />
                  Public
                </>
              ) : (
                <>
                  <Lock size={10} />
                  Private
                </>
              )}
            </Badge>

            {/* Toggle editor (mobile) */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 lg:hidden"
                  onClick={() => setEditorVisible((v) => !v)}
                >
                  {editorVisible ? (
                    <PanelRightClose size={14} />
                  ) : (
                    <PanelRightOpen size={14} />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {editorVisible ? "Hide editor" : "Show editor"}
              </TooltipContent>
            </Tooltip>

            {/* Toggle preview */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setPreviewVisible((v) => !v)}
                >
                  {previewVisible ? <EyeOff size={14} /> : <Eye size={14} />}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {previewVisible ? "Hide preview" : "Show preview"}
              </TooltipContent>
            </Tooltip>

            {/* Download */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={handlePrint}
                >
                  <Download size={13} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Download PDF</TooltipContent>
            </Tooltip>

            {/* Open public link */}
            {watchedValues.visibility === "PUBLIC" && !isNew && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    asChild
                  >
                    <a
                      href={`https://profyl.io/r/${watchedValues.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink size={13} />
                    </a>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Open public link</TooltipContent>
              </Tooltip>
            )}

            {/* Primary CTA */}
            {isNew ? (
              <Button
                size="sm"
                className="h-8 px-4 text-sm"
                onClick={handleSubmit(handleCreate)}
                disabled={createMutation.isPending}
              >
                {createMutation.isPending ? (
                  <Loader2 size={13} className="animate-spin mr-1.5" />
                ) : (
                  <Save size={13} className="mr-1.5" />
                )}
                Create resume
              </Button>
            ) : (
              <Button
                size="sm"
                variant="outline"
                className="h-8 px-3 text-sm"
                onClick={async () => {
                  const ok = await saveNow();
                  toast({
                    description: ok
                      ? "Resume updated"
                      : "Could not update resume. Try again.",
                    variant: ok ? "success" : "destructive",
                  });
                }}
                disabled={saveStatus === "saving" || !isDirty}
              >
                <Save size={13} className="mr-1.5" />
                Save
              </Button>
            )}
          </div>
        </div>

        {/* ── BODY ──────────────────────────────────────────────────────────── */}
        <div className="flex flex-1 overflow-hidden">
          {/* Editor panel */}
          {editorVisible && (
            <div className="w-full md:w-[320px] lg:w-90 border-r border-border overflow-y-auto shrink-0 bg-background">
              <div className="p-5">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-4">
                  Resume details
                </p>
                <form onSubmit={handleSubmit(handleCreate)}>
                  <EditorPanel
                    register={register}
                    control={control}
                    setValue={setValue}
                    errors={errors}
                    profile={profile}
                    isNew={isNew}
                    experience={experience}
                    education={education}
                    projects={projects}
                    certifications={certifications}
                    skills={Object.values(groupedByCategory).flat()}
                    selectedItems={selectedItems}
                    onItemsChange={handleItemsChange}
                  />
                </form>
              </div>
            </div>
          )}

          {/* Preview panel */}
          {previewVisible && (
            <div className="flex-1 overflow-auto bg-[#ECEAF3]">
              {/* Canvas */}
              <div
                className="flex justify-center py-10 px-6"
                style={{ minWidth: `${794 * (zoom / 100) + 80}px` }}
              >
                <div
                  className="origin-top transition-transform duration-150 shadow-2xl"
                  style={{
                    transform: `scale(${zoom / 100})`,
                    transformOrigin: "top center",
                  }}
                >
                  <A4Resume
                    profile={profile}
                    form={watchedValues}
                    experience={selectedItems.experience}
                    education={selectedItems.education}
                    projects={selectedItems.projects}
                    certifications={selectedItems.certifications}
                    skillsByCategory={groupSelectedSkills()}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Both hidden fallback */}
          {!editorVisible && !previewVisible && (
            <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground">
              <p>Toggle editor or preview from the toolbar.</p>
            </div>
          )}

          <UpgradeModal
            open={showUpgradeModal}
            onOpenChange={setShowUpgradeModal}
            feature="resumes"
            limit={subscription?.usage.resumes.limit}
          />
        </div>
      </div>
    </TooltipProvider>
  );
}
