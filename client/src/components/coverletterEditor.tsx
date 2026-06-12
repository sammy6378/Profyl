/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// ── Services ──────────────────────────────────────────────────────────────
import {
  useCoverLetterQuery,
  useCreateCoverLetterMutation,
  useUpdateCoverLetterMutation,
  type CreateCoverLetterPayload,
  type UpdateCoverLetterPayload,
} from "@/api/services/cl.s";
import { useProfileByAuthIdQuery } from "@/api/services/profile.s";
import { useAuthStore } from "@/api/store/store";
import { useResumesQuery } from "@/api/services/resume.s";

// ── Shadcn ────────────────────────────────────────────────────────────────
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";

// ── Icons ─────────────────────────────────────────────────────────────────
import {
  ChevronLeft,
  Save,
  Download,
  CheckCircle2,
  Clock,
  Loader2,
  Eye,
  EyeOff,
  PanelRightClose,
  PanelRightOpen,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────
type CLForm = {
  title: string;
  company: string;
  role: string;
  resume_id: string;
  content: string;
};

type SaveStatus = "idle" | "saving" | "saved" | "error";

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
function todayFormatted() {
  return new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function wordCount(text: string) {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

// ─────────────────────────────────────────────────────────────────────────────
// Autosave hook  (identical pattern to ResumeEditorPage)
// ─────────────────────────────────────────────────────────────────────────────
function useAutosave(id: string | undefined, values: CLForm, enabled: boolean) {
  const update = useUpdateCoverLetterMutation();
  const [status, setStatus] = useState<SaveStatus>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(1);
  const lastSaved = useRef("");

  const flush = useCallback(
    async (vals: CLForm) => {
      if (!id) return;
      setStatus("saving");
      try {
        const payload: UpdateCoverLetterPayload = {
          title: vals.title,
          company: vals.company,
          role: vals.role,
          resume_id: vals.resume_id || undefined,
          content: vals.content,
        };
        await update.mutateAsync({ id, payload });
        lastSaved.current = JSON.stringify(vals);
        setStatus("saved");
        setTimeout(() => setStatus("idle"), 2500);
      } catch {
        setStatus("error");
      }
    },
    [id, update],
  );

  useEffect(() => {
    if (!enabled || !id) return;
    const s = JSON.stringify(values);
    if (s === lastSaved.current) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => flush(values), 2000);
    return () => clearTimeout(timer.current);
  }, [values, enabled, id, flush]);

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
// Letter preview  — printed A4 letter, inline styles only
// Signature element: a left-column sender sidebar on the printed letter,
// like high-end agency correspondence, distinct from the resume's top-aligned header.
// ─────────────────────────────────────────────────────────────────────────────
type PreviewProps = {
  profile: any;
  form: CLForm;
  zoom: number;
};

export function LetterPreview({ profile, form, zoom }: PreviewProps) {
  const name =
    [profile?.first_name, profile?.last_name].filter(Boolean).join(" ") ||
    "Your Name";
  const socials = (profile?.social_links ?? {}) as Record<string, string>;

  // Parse content into paragraphs for the preview
  const paragraphs = (form.content || "")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  // If empty, show placeholder paragraphs
  const displayParas = paragraphs.length
    ? paragraphs
    : [
        `I am writing to express my strong interest in the ${form.role || "[Role]"} position at ${form.company || "[Company]"}.`,
        "Your letter body will appear here as you type in the editor on the left.",
        "Thank you for considering my application. I look forward to the opportunity to discuss how I can contribute to your team.",
      ];

  const S: Record<string, React.CSSProperties> = {
    page: {
      width: "794px",
      minHeight: "1123px",
      background: "#fff",
      fontFamily: "'Times New Roman', Georgia, serif",
      fontSize: "13px",
      lineHeight: "1.65",
      color: "#111",
      display: "flex",
    },
    body: {
      flex: 1,
      padding: "56px 60px 56px 48px",
    },
    senderBlock: {
      marginBottom: "32px",
    },
    senderName: {
      fontFamily: "'Arial', Helvetica, sans-serif",
      fontSize: "18px",
      fontWeight: "700",
      letterSpacing: "-0.2px",
      color: "#0f172a",
      margin: "0 0 3px",
    },
    senderMeta: {
      fontFamily: "'Arial', Helvetica, sans-serif",
      fontSize: "11.5px",
      color: "#64748b",
      lineHeight: "1.6",
    },
    dateBlock: {
      fontFamily: "'Arial', Helvetica, sans-serif",
      fontSize: "12px",
      color: "#64748b",
      marginBottom: "28px",
    },
    recipientBlock: {
      marginBottom: "28px",
    },
    recipientCompany: {
      fontFamily: "'Arial', Helvetica, sans-serif",
      fontSize: "13px",
      fontWeight: "700",
      color: "#0f172a",
      margin: "0 0 2px",
    },
    recipientRole: {
      fontFamily: "'Arial', Helvetica, sans-serif",
      fontSize: "12px",
      color: "#555",
    },
    rule: {
      border: "none",
      borderTop: "0.75px solid #e2e8f0",
      margin: "0 0 24px",
    },
    salutation: {
      marginBottom: "16px",
      fontFamily: "'Times New Roman', Georgia, serif",
    },
    para: {
      margin: "0 0 16px",
      textAlign: "justify" as const,
    },
    closing: {
      marginTop: "28px",
    },
    closingLine: {
      fontFamily: "'Times New Roman', Georgia, serif",
      marginBottom: "36px",
    },
    signatureName: {
      fontFamily: "'Arial', Helvetica, sans-serif",
      fontWeight: "700",
      fontSize: "13px",
    },
    signatureTitle: {
      fontFamily: "'Arial', Helvetica, sans-serif",
      fontSize: "12px",
      color: "#64748b",
      marginTop: "2px",
    },
  };

  return (
    <div
      className="origin-top shadow-2xl transition-transform duration-150"
      style={{
        transform: `scale(${zoom / 100})`,
        transformOrigin: "top center",
      }}
    >
      <div id="cover-letter-a4" style={S.page}>
        {/* Left accent bar */}
        <div style={S.sidebar} />

        {/* Letter body */}
        <div style={S.body}>
          {/* Sender */}
          <div style={S.senderBlock}>
            <p style={S.senderName}>{name}</p>
            <div style={S.senderMeta}>
              {profile?.title && <div>{profile.title}</div>}
              {profile?.location && <div>{profile.location}</div>}
              {profile?.phone && <div>{profile.phone}</div>}
              {socials.github && (
                <div>{socials.github.replace(/^https?:\/\//, "")}</div>
              )}
              {socials.linkedin && (
                <div>{socials.linkedin.replace(/^https?:\/\//, "")}</div>
              )}
            </div>
          </div>

          {/* Date */}
          <div style={S.dateBlock}>{todayFormatted()}</div>

          {/* Recipient */}
          {(form.company || form.role) && (
            <div style={S.recipientBlock}>
              {form.company && <p style={S.recipientCompany}>{form.company}</p>}
              {form.role && (
                <p style={S.recipientRole}>Re: {form.role} position</p>
              )}
            </div>
          )}

          <hr style={S.rule} />

          {/* Salutation */}
          <p style={S.salutation}>
            Dear Hiring Manager{form.company ? ` at ${form.company}` : ""},
          </p>

          {/* Body */}
          {displayParas.map((para, i) => (
            <p key={i} style={S.para}>
              {para}
            </p>
          ))}

          {/* Closing */}
          <div style={S.closing}>
            <p style={S.closingLine}>Yours sincerely,</p>
            <div style={S.signatureName}>{name}</div>
            {profile?.title && (
              <div style={S.signatureTitle}>{profile.title}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Editor panel (left)
// ─────────────────────────────────────────────────────────────────────────────
function EditorPanel({
  register,
  control,
  setValue,
  errors,
  resumes,
  isNew,
}: {
  register: any;
  control: any;
  setValue: any;
  errors: any;
  resumes: { id: string; name: string }[];
  isNew: boolean;
}) {
  const content = (useWatch({ control, name: "content" }) as string) ?? "";
  const resumeId = (useWatch({ control, name: "resume_id" }) as string) ?? "";
  const wc = wordCount(content);

  return (
    <div className="space-y-5">
      {/* Title */}
      <div>
        <Label className="text-xs text-muted-foreground mb-1.5 block font-medium">
          Title
        </Label>
        <Input
          {...register("title", { required: "Title is required" })}
          className={cn(
            "h-9 font-medium text-sm",
            errors.title && "border-destructive",
          )}
          placeholder="e.g. Cover Letter — Stripe Engineering"
          autoFocus={isNew}
        />
        {errors.title && (
          <p className="text-xs text-destructive mt-1">
            {errors.title.message}
          </p>
        )}
      </div>

      {/* Company + Role */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs text-muted-foreground mb-1.5 block font-medium">
            Company
          </Label>
          <Input
            {...register("company")}
            className="h-9 text-sm"
            placeholder="Stripe"
          />
        </div>
        <div>
          <Label className="text-xs text-muted-foreground mb-1.5 block font-medium">
            Role
          </Label>
          <Input
            {...register("role")}
            className="h-9 text-sm"
            placeholder="Senior Engineer"
          />
        </div>
      </div>

      {/* Linked resume */}
      <div>
        <Label className="text-xs text-muted-foreground mb-1.5 block font-medium">
          Linked resume
          <span className="font-normal ml-1 opacity-60">— optional</span>
        </Label>
        <Select
          value={resumeId}
          onValueChange={(v) => setValue("resume_id", v, { shouldDirty: true })}
        >
          <SelectTrigger className="h-9 text-sm">
            <SelectValue placeholder="Select a resume…" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">None</SelectItem>
            {resumes.map((r) => (
              <SelectItem key={r.id} value={r.id}>
                {r.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Separator />

      {/* Content */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <Label className="text-xs text-muted-foreground font-medium">
            Letter body
          </Label>
          <span
            className={cn(
              "text-[10px] tabular-nums",
              wc > 500 ? "text-amber-500" : "text-muted-foreground/60",
            )}
          >
            {wc} word{wc !== 1 ? "s" : ""}
          </span>
        </div>
        <Textarea
          {...register("content")}
          style={{
            height: "400px",
            overflowY: "auto" as const,
            whiteSpace: "pre-wrap",
            wordWrap: "break-word",
          }}
          rows={18}
          className="text-sm leading-relaxed resize-none font-mono"
          placeholder={`Start with a strong opening.\n\nUse blank lines to separate paragraphs — each paragraph break will appear in the preview.\n\nEnd with why you're excited about this specific role at this specific company.`}
        />
        <p className="text-[10px] text-muted-foreground mt-1.5">
          Separate paragraphs with a blank line. The preview updates as you
          type.
        </p>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────────────────────
export default function CoverLetterEditor() {
  const { id } = useParams<{ id?: string }>();
  const isNew = !id || id === "new";
  const navigate = useNavigate();

  const user = useAuthStore((s) => s.user);
  const { data: profile } = useProfileByAuthIdQuery(user?.userId, {
    enabled: Boolean(user?.userId),
  });
  const profileId = profile?.id ?? "";

  const { data: resumes = [] } = useResumesQuery({ enabled: true });

  // Existing letter (edit mode)
  const { data: existing, isLoading } = useCoverLetterQuery(
    isNew ? undefined : id,
    { enabled: !isNew && !!id },
  );

  const createMutation = useCreateCoverLetterMutation();

  // UI state
  const [zoom, setZoom] = useState(72);
  const [previewVisible, setPreviewVisible] = useState(true);
  const [editorVisible, setEditorVisible] = useState(true);

  // Form
  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isDirty },
  } = useForm<CLForm>({
    defaultValues: {
      title: "",
      company: "",
      role: "",
      resume_id: "",
      content: "",
    },
  });

  // Populate on load (edit mode)
  useEffect(() => {
    if (existing) {
      reset({
        title: existing.title,
        company: existing.company ?? "",
        role: existing.role ?? "",
        resume_id: existing.resume_id ?? "",
        content: existing.content ?? "",
      });
    }
  }, [existing]); // eslint-disable-line

  const watchedValues = useWatch({ control }) as CLForm;

  // Autosave (edit mode)
  const { status: saveStatus, saveNow } = useAutosave(
    isNew ? undefined : id,
    watchedValues,
    !isNew && !!id,
  );

  // Create
  const handleCreate = async (values: CLForm) => {
    if (!profileId) {
      toast.error("Profile not found.");
      return;
    }
    try {
      const created = await createMutation.mutateAsync({
        profile_id: profileId,
        title: values.title,
        company: values.company,
        role: values.role,
        resume_id: values.resume_id || "",
        content: values.content,
      } as CreateCoverLetterPayload);
      toast.success("Cover letter created");
      navigate(`/dashboard/r/cover-letter/${created.id}`, { replace: true });
    } catch {
      toast.error("Could not save cover letter. Try again.");
    }
  };

  // Print / download
  const handlePrint = () => {
    const el = document.getElementById("cover-letter-a4");
    if (!el) return;
    const win = window.open("", "_blank");
    if (!win) return;
    win.document
      .write(`<!DOCTYPE html><html><head><title>${watchedValues.title || "Cover Letter"}</title>
      <style>
        *{margin:0;padding:0;box-sizing:border-box}
        body{margin:0}
        @page{size:A4;margin:0}
        @media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
      </style></head>
      <body>${el.outerHTML}</body></html>`);
    win.document.close();
    win.focus();
    setTimeout(() => {
      win.print();
      win.close();
    }, 350);
  };

  if (!isNew && isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 size={26} className="animate-spin text-primary" />
      </div>
    );
  }

  const displayTitle = watchedValues.title || "Untitled cover letter";

  return (
    <TooltipProvider delayDuration={0}>
      <div
        className="flex flex-col overflow-hidden"
        style={{ height: "calc(100vh - 64px)" }}
      >
        {/* ── TOP TOOLBAR ───────────────────────────────────────────────── */}
        <div className="h-12 border-b border-border bg-background flex items-center justify-between px-3 md:px-5 shrink-0 gap-3 z-20">
          {/* Left */}
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 shrink-0"
                  onClick={() => navigate("/dashboard/r/cover-letters")}
                >
                  <ChevronLeft size={16} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Back to cover letters</TooltipContent>
            </Tooltip>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold truncate leading-tight max-w-50 md:max-w-85">
                {displayTitle}
              </p>
              <div className="flex items-center gap-2 h-3.5">
                {isNew ? (
                  <span className="text-[10px] text-muted-foreground">
                    New cover letter
                  </span>
                ) : (
                  <SaveIndicator status={saveStatus} />
                )}
              </div>
            </div>
          </div>

          {/* Centre: zoom (desktop) */}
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
                  onClick={() => setZoom(72)}
                >
                  <RotateCcw size={11} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Reset zoom</TooltipContent>
            </Tooltip>
          </div>

          {/* Right: actions */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Word count badge */}
            {watchedValues.content && (
              <Badge
                variant="outline"
                className="hidden sm:flex h-7 text-xs gap-1 text-muted-foreground"
              >
                {wordCount(watchedValues.content)} words
              </Badge>
            )}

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
                Save letter
              </Button>
            ) : (
              <Button
                size="sm"
                variant="outline"
                className="h-8 px-3 text-sm"
                onClick={saveNow}
                disabled={saveStatus === "saving" || !isDirty}
              >
                <Save size={13} className="mr-1.5" />
                Save now
              </Button>
            )}
          </div>
        </div>

        {/* ── BODY ────────────────────────────────────────────────────────── */}
        <div className="flex flex-1 overflow-hidden">
          {/* Editor panel */}
          {editorVisible && (
            <div className="w-full md:w-[320px] lg:w-90 border-r border-border overflow-y-auto shrink-0 bg-background">
              <div className="p-5">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-4">
                  Cover letter details
                </p>
                <form onSubmit={handleSubmit(handleCreate)}>
                  <EditorPanel
                    register={register}
                    control={control}
                    setValue={setValue}
                    errors={errors}
                    resumes={resumes}
                    isNew={isNew}
                  />
                </form>
              </div>
            </div>
          )}

          {/* Preview panel */}
          {previewVisible && (
            <div className="flex-1 overflow-auto bg-[#ECEAF3]">
              <div
                className="flex justify-center py-10 px-6"
                style={{ minWidth: `${794 * (zoom / 100) + 80}px` }}
              >
                <LetterPreview
                  profile={profile}
                  form={watchedValues}
                  zoom={zoom}
                />
              </div>
            </div>
          )}

          {/* Both hidden */}
          {!editorVisible && !previewVisible && (
            <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground">
              Toggle editor or preview from the toolbar.
            </div>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}
