/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// ── Services ─────────────────────────────────────────────────────────────────
import {
  useResumeQuery,
  useCreateResumeMutation,
  useUpdateResumeMutation,
  type CreateResumePayload,
  type UpdateResumePayload,
} from "@/api/services/resume.s";
import {
  useProfileByAuthIdQuery,
  type Profile,
} from "@/api/services/profile.s";
import { useAuthStore } from "@/api/store/store";
import {
  useExperienceQuery,
  type Experience,
} from "@/api/services/experience.s";
import { useEducationQuery, type Education } from "@/api/services/education.s";
import { useSkillsQuery, type Skill } from "@/api/services/skills.s";
import { useProjectsQuery, type Project } from "@/api/services/projects.s";
import {
  useCertificationsQuery,
  type Certification,
} from "@/api/services/certs.s";

// ── Shadcn ────────────────────────────────────────────────────────────────────
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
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
  Copy,
  ExternalLink,
  CheckCircle2,
  Clock,
  Loader2,
  Eye,
  EyeOff,
  PanelRightClose,
  PanelRightOpen,
} from "lucide-react";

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

function fmtDate(raw?: string | null): string {
  if (!raw) return "Present";
  const d = new Date(raw);
  if (isNaN(d.getTime())) return raw;
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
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
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>();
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
      } catch {
        setStatus("error");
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
// A4 Resume — printed layout, inline styles only so it survives window.open
// ─────────────────────────────────────────────────────────────────────────────

type A4Props = {
  profile?: Profile | null;
  form: ResumeForm;
  experience: Experience[];
  education: Education[];
  skills: Skill[];
  projects: Project[];
  certifications: Certification[];
};

function A4Resume({
  profile,
  form,
  experience,
  education,
  skills,
  projects,
  certifications,
}: A4Props) {
  const socials = (profile?.social_links ?? {}) as Record<string, string>;
  const name =
    [profile?.first_name, profile?.last_name].filter(Boolean).join(" ") ||
    "Your Name";

  const S: Record<string, React.CSSProperties> = {
    root: {
      width: "794px",
      minHeight: "1123px",
      backgroundColor: "#fff",
      padding: "48px 56px",
      fontFamily: "'Times New Roman', Georgia, serif",
      fontSize: "11.5px",
      lineHeight: "1.5",
      color: "#111",
    },
    header: {
      marginBottom: "24px",
      textAlign: "center" as const,
    },
    h1: {
      fontFamily: "'Arial', Helvetica, sans-serif",
      fontSize: "28px",
      fontWeight: "700",
      letterSpacing: "-0.5px",
      margin: "0 0 8px",
      textTransform: "uppercase" as const,
    },
    headlineLocationRow: {
      fontFamily: "'Arial', Helvetica, sans-serif",
      fontSize: "13px",
      color: "#333",
      margin: "0 0 10px",
      letterSpacing: "0.3px",
    },
    contactRow: {
      display: "flex",
      justifyContent: "center",
      flexWrap: "wrap" as const,
      gap: "0 12px",
      fontSize: "11px",
      color: "#555",
      fontFamily: "'Arial', Helvetica, sans-serif",
      marginBottom: "4px",
    },
    contactSep: { color: "#999" },
    link: {
      color: "#555",
      textDecoration: "none",
      borderBottom: "0.5px solid #ddd",
    },
    rule: {
      border: "none",
      borderTop: "1px solid #111",
      margin: "16px 0 0",
      width: "100%",
    },
    sectionWrap: { marginTop: "18px" },
    sectionTitle: {
      fontFamily: "'Arial', Helvetica, sans-serif",
      fontSize: "11px",
      fontWeight: "700",
      textTransform: "uppercase" as const,
      letterSpacing: "1.2px",
      margin: "0 0 8px",
      paddingBottom: "4px",
      borderBottom: "0.8px solid #aaa",
    },
    entryWrap: { marginBottom: "14px" },
    entryHead: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "baseline",
      fontFamily: "'Arial', Helvetica, sans-serif",
      marginBottom: "3px",
    },
    entryTitle: {
      fontWeight: "700",
      fontSize: "12px",
      letterSpacing: "0.2px",
    },
    entryDate: {
      fontSize: "10.5px",
      color: "#555",
      whiteSpace: "nowrap" as const,
      marginLeft: "12px",
    },
    entrySub: {
      fontStyle: "italic" as const,
      fontSize: "11px",
      color: "#444",
      margin: "3px 0 6px",
    },
    entryBody: { margin: "6px 0 0", color: "#222", lineHeight: "1.5" },
    bulletItem: {
      display: "flex",
      gap: "8px",
      margin: "4px 0",
      lineHeight: "1.5",
    },
    bullet: {
      flexShrink: 0,
      marginTop: "0px",
      color: "#444",
      fontSize: "11px",
    },
    skillLine: {
      margin: "6px 0 0",
      lineHeight: "1.6",
      fontSize: "11px",
    },
    certItem: {
      margin: "5px 0",
      fontFamily: "'Arial', Helvetica, sans-serif",
      fontSize: "11px",
      lineHeight: "1.5",
    },
  };

  // Helper function to render bullet points from description
  const renderBulletPoints = (description: string) => {
    if (!description) return null;

    // Split by newlines and filter out empty lines
    const lines = description.split(/\r?\n/).filter((line) => line.trim());

    return (
      <div style={{ margin: "6px 0 0" }}>
        {lines.map((line, idx) => {
          // Remove leading dash or bullet if present
          const cleanLine = line.replace(/^[-•]\s*/, "").trim();
          if (!cleanLine) return null;

          return (
            <div key={idx} style={S.bulletItem}>
              <span style={S.bullet}>•</span>
              <span style={{ flex: 1 }}>{cleanLine}</span>
            </div>
          );
        })}
      </div>
    );
  };

  // Build contact items
  const user = useAuthStore((state) => state.user);
  const userEmail = user?.email;

  // Headline and location (same line with | separator)
  const headlineLocation = [form.headline, profile?.location]
    .filter(Boolean)
    .join(" | ");

  // Email and phone
  const emailPhone = [userEmail, profile?.phone].filter(Boolean).join(" | ");

  // Clickable links
  const links: { url: string; label: string }[] = [];
  if (socials.github) {
    const url = socials.github;
    links.push({
      url,
      label: url.replace(/^https?:\/\//, "").replace(/\/$/, ""),
    });
  }
  if (socials.linkedin) {
    const url = socials.linkedin;
    links.push({
      url,
      label: url.replace(/^https?:\/\//, "").replace(/\/$/, ""),
    });
  }
  if (socials.website) {
    const url = socials.website;
    links.push({
      url,
      label: url.replace(/^https?:\/\//, "").replace(/\/$/, ""),
    });
  }

  return (
    <div id="resume-a4" style={S.root}>
      {/* ── HEADER (CENTERED) ── */}
      <header style={S.header}>
        <h1 style={S.h1}>{name}</h1>

        {/* Headline | Location */}
        {headlineLocation && (
          <div style={S.headlineLocationRow}>{headlineLocation}</div>
        )}

        {/* Email | Phone */}
        {emailPhone && (
          <div style={S.contactRow}>
            <span>{emailPhone}</span>
          </div>
        )}

        {/* Clickable Links */}
        {links.length > 0 && (
          <div style={{ ...S.contactRow, marginTop: "2px" }}>
            {links.map((link, i) => (
              <span
                key={i}
                style={{ display: "flex", alignItems: "center", gap: "10px" }}
              >
                {i > 0 && <span style={S.contactSep}>|</span>}
                <a
                  href={link.url}
                  style={S.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {link.label}
                </a>
              </span>
            ))}
          </div>
        )}
      </header>

      {/* ── CAREER OBJECTIVE ── */}
      {(form.summary_override || profile?.bio) && (
        <Section title="Career Objective" S={S}>
          <p style={{ margin: "4px 0 0", lineHeight: "1.5" }}>
            {form.summary_override || profile?.bio}
          </p>
        </Section>
      )}

      {/* ── SKILLS ── */}
      {skills.length > 0 && (
        <Section title="Skills" S={S}>
          <p style={S.skillLine}>
            {skills.map((s: Skill) => s.name).join("  •  ")}
          </p>
        </Section>
      )}

      {/* ── EDUCATION ── */}
      {education.length > 0 && (
        <Section title="Education" S={S}>
          {education.map((edu: Education) => (
            <div key={edu.id} style={S.entryWrap}>
              <div style={S.entryHead}>
                <span style={S.entryTitle}>{edu.institution}</span>
                <span style={S.entryDate}>
                  {fmtDate(edu.start_date)} – {fmtDate(edu.end_date)}
                </span>
              </div>
              {(edu.degree || edu.field_of_study) && (
                <p style={S.entrySub}>
                  {[edu.degree, edu.field_of_study]
                    .filter(Boolean)
                    .join(" in ")}
                </p>
              )}
            </div>
          ))}
        </Section>
      )}

      {/* ── EXPERIENCE ── */}
      {experience.length > 0 && (
        <Section title="Experience" S={S}>
          {experience.map((exp: Experience) => (
            <div key={exp.id} style={S.entryWrap}>
              <div style={S.entryHead}>
                <span style={S.entryTitle}>{exp.position}</span>
                <span style={S.entryDate}>
                  {fmtDate(exp.start_date)} – {fmtDate(exp.end_date)}
                </span>
              </div>
              <p style={S.entrySub}>{exp.company_name}</p>
              {exp.description && renderBulletPoints(exp.description)}
            </div>
          ))}
        </Section>
      )}

      {/* ── PROJECTS ── */}
      {projects.length > 0 && (
        <Section title="Projects" S={S}>
          {projects.map((proj: Project) => (
            <div key={proj.id} style={S.entryWrap}>
              <div style={S.entryHead}>
                <span style={S.entryTitle}>{proj.title}</span>
                <span style={S.entryDate}>
                  {[proj.live_url && "Live", proj.github_url && "Code"]
                    .filter(Boolean)
                    .join("  •  ")}
                </span>
              </div>
              {proj.description && (
                <div style={S.entryBody}>{proj.description}</div>
              )}
            </div>
          ))}
        </Section>
      )}

      {/* ── CERTIFICATIONS ── */}
      {certifications.length > 0 && (
        <Section title="Awards and Certificates" S={S}>
          {certifications.map((cert: Certification) => (
            <p key={cert.id} style={S.certItem}>
              • {cert.title}
              {cert.issuer && ` – ${cert.issuer}`}
              {cert.issue_date && `, ${fmtDate(cert.issue_date)}`}
            </p>
          ))}
        </Section>
      )}
    </div>
  );
}

function Section({
  title,
  children,
  S,
}: {
  title: string;
  children: React.ReactNode;
  S: Record<string, React.CSSProperties>;
}) {
  return (
    <div style={S.sectionWrap}>
      <p style={S.sectionTitle}>{title}</p>
      {children}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Editor panel (left column)
// ─────────────────────────────────────────────────────────────────────────────
function EditorPanel({
  register,
  control,
  setValue,
  errors,
  profile,
  isNew,
}: {
  register: any;
  control: any;
  setValue: any;
  errors: any;
  profile: Profile;
  isNew: boolean;
}): import("react").JSX.Element {
  const name = useWatch({ control, name: "name" });
  const slug = useWatch({ control, name: "slug" });
  const visibility = useWatch({ control, name: "visibility" });

  // Auto-derive slug from name (only while it hasn't been manually touched)
  const slugTouched = useRef(false);
  useEffect(() => {
    if (!slugTouched.current) {
      setValue("slug", slugify(name || ""), { shouldDirty: true });
    }
  }, [name, setValue]);

  return (
    <div className="space-y-5">
      {/* Resume name */}
      <div>
        <Label className="text-xs text-muted-foreground mb-1.5 block font-medium">
          Resume name
        </Label>
        <Input
          {...register("name", { required: "Name is required" })}
          className={cn(
            "h-9 font-medium text-sm",
            errors.name && "border-destructive",
          )}
          placeholder="e.g. Full-Stack Engineer · Stripe"
          autoFocus={isNew}
        />
        {errors.name && (
          <p className="text-xs text-destructive mt-1">{errors.name.message}</p>
        )}
      </div>

      {/* Public URL */}
      <div>
        <Label className="text-xs text-muted-foreground mb-1.5 block font-medium">
          Public URL
        </Label>
        <div className="flex items-center gap-1.5">
          <div className="flex flex-1 items-center h-9 rounded-md border border-border bg-muted/40 px-3 text-sm overflow-hidden min-w-0">
            <span className="text-muted-foreground/50 shrink-0 text-xs">
              profyl.io/r/
            </span>
            <span className="font-mono text-foreground truncate text-xs ml-0.5">
              {slug || "your-slug"}
            </span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 shrink-0"
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(`https://profyl.io/r/${slug}`);
              toast.success("Link copied");
            }}
          >
            <Copy size={13} />
          </Button>
        </div>
        <input type="hidden" {...register("slug")} />
      </div>

      {/* Headline */}
      <div>
        <Label className="text-xs text-muted-foreground mb-1.5 block font-medium">
          Headline
          <span className="font-normal ml-1 opacity-60">
            — shown under your name
          </span>
        </Label>
        <Input
          {...register("headline")}
          className="h-9 text-sm"
          placeholder={profile?.title ?? "Full-Stack Engineer · Open to remote"}
        />
      </div>

      {/* Summary override */}
      <div>
        <Label className="text-xs text-muted-foreground mb-1.5 block font-medium">
          Career objective
        </Label>
        <Textarea
          {...register("summary_override")}
          rows={7}
          className="text-sm resize-none leading-relaxed"
          placeholder={
            profile?.bio
              ? `Defaults to your bio:\n\n"${profile.bio.slice(0, 100)}…"\n\nType here to tailor it for this resume.`
              : "Write a tailored career objective for this specific application…"
          }
        />
      </div>

      {/* Visibility */}
      <div>
        <Label className="text-xs text-muted-foreground mb-1.5 block font-medium">
          Visibility
        </Label>
        <Select
          value={visibility}
          onValueChange={(v) =>
            setValue("visibility", v, { shouldDirty: true })
          }
        >
          <SelectTrigger className="h-9 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="PRIVATE">
              <span className="flex items-center gap-2">
                <Lock size={12} className="text-muted-foreground" />
                Private — only you can view
              </span>
            </SelectItem>
            <SelectItem value="PUBLIC">
              <span className="flex items-center gap-2">
                <Globe size={12} className="text-primary" />
                Public — shareable link active
              </span>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Separator />

      {/* Info callout */}
      <div className="rounded-lg border border-dashed p-4 bg-muted/20 space-y-1">
        <p className="text-xs font-medium">
          Profile data is pulled automatically
        </p>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Experience, education, skills, projects and certifications come from
          your profile. Edit them in the{" "}
          <a href="/dashboard/resumes" className="text-primary hover:underline">
            Resume builder
          </a>
          .
        </p>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────────────────────
export default function ResumeEditorPage() {
  const { resumeId } = useParams<{ resumeId?: string }>();
  const isNew = !resumeId || resumeId === "new";
  const navigate = useNavigate();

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

  const { data: skillsData = [] } = useSkillsQuery({
    enabled: !!profileId,
  });
  const skills = skillsData.filter((item) => item.profile_id === profileId);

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

  const createMutation = useCreateResumeMutation();

  // UI state
  const [zoom, setZoom] = useState(73);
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
      reset({
        name,
        slug: slugify(name),
        headline: profile.title ?? "",
        summary_override: "",
        visibility: "PRIVATE",
      });
    }
  }, [profile, isNew]); // eslint-disable-line

  // When existing resume loads, populate form
  useEffect(() => {
    if (existing) {
      reset({
        name: existing.name,
        slug: existing.slug,
        headline: existing.headline ?? "",
        summary_override: existing.summary_override ?? "",
        visibility: existing.visibility,
      });
    }
  }, [existing]); // eslint-disable-line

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
      toast.error("Profile not found.");
      return;
    }
    try {
      const created = await createMutation.mutateAsync({
        profile_id: profileId,
        name: values.name,
        slug: values.slug,
        headline: values.headline,
        summary_override: values.summary_override,
        visibility: values.visibility,
      } as CreateResumePayload);
      toast.success("Resume created");
      navigate(`/dashboard/resumes/${created.id}`, { replace: true });
    } catch {
      toast.error("Could not create resume. Try again.");
    }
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
                onClick={saveNow}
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
                    experience={experience}
                    education={education}
                    skills={skills}
                    projects={projects}
                    certifications={certifications}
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
        </div>
      </div>
    </TooltipProvider>
  );
}
