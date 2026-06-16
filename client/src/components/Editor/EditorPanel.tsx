/* eslint-disable @typescript-eslint/no-explicit-any */
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useWatch } from "react-hook-form";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, Globe, Lock } from "lucide-react";
import type { Profile } from "@/api/services/profile.s";
import type { Experience } from "@/api/services/experience.s";
import type { Education } from "@/api/services/education.s";
import type { Project } from "@/api/services/projects.s";
import type { Certification } from "@/api/services/certs.s";
import { ItemSelector } from "./ItemSelector";



function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60);
}

function EditorPanel({
  register,
  control,
  setValue,
  errors,
  profile,
  isNew,
  experience,
  education,
  projects,
  certifications,
  skills,
  selectedItems,
  onItemsChange,
}: {
  register: any;
  control: any;
  setValue: any;
  errors: any;
  profile?: Profile | null;
  isNew: boolean;
  experience: Experience[];
  education: Education[];
  projects: Project[];
  certifications: Certification[];
  skills: any[];
  selectedItems: {
    experience: Experience[];
    education: Education[];
    projects: Project[];
    certifications: Certification[];
    skills: any[];
  };
  onItemsChange: (section: string, items: any[]) => void;
}): import("react").JSX.Element {
  const name = useWatch({ control, name: "name" });
  const slug = useWatch({ control, name: "slug" });
  const visibility = useWatch({ control, name: "visibility" });
  const origin = `${window.location.origin}/r/`;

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
              {origin}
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
              navigator.clipboard.writeText(`${origin}/${slug}`);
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

      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
          Resume Sections
        </p>
        <ItemSelector
          title="Experience"
          allItems={experience}
          selectedItems={selectedItems.experience}
          onSelectionChange={(items) => onItemsChange("experience", items)}
          onReorder={(items) => onItemsChange("experience", items)}
          getLabel={(item) => `${item.position} at ${item.company_name}`}
          itemId={(item) => item.id}
        />

        <ItemSelector
          title="Education"
          allItems={education}
          selectedItems={selectedItems.education}
          onSelectionChange={(items) => onItemsChange("education", items)}
          onReorder={(items) => onItemsChange("education", items)}
          getLabel={(item) => `${item.degree} – ${item.institution}`}
          itemId={(item) => item.id}
        />

        <ItemSelector
          title="Projects"
          allItems={projects}
          selectedItems={selectedItems.projects}
          onSelectionChange={(items) => onItemsChange("projects", items)}
          onReorder={(items) => onItemsChange("projects", items)}
          getLabel={(item) => item.title}
          itemId={(item) => item.id}
        />

        <ItemSelector
          title="Skills"
          allItems={skills}
          selectedItems={selectedItems.skills}
          onSelectionChange={(items) => onItemsChange("skills", items)}
          onReorder={(items) => onItemsChange("skills", items)}
          getLabel={(item) => item.skillDetails?.name || "Unknown"}
          itemId={(item) => item.id}
        />

        <ItemSelector
          title="Certifications"
          allItems={certifications}
          selectedItems={selectedItems.certifications}
          onSelectionChange={(items) => onItemsChange("certifications", items)}
          onReorder={(items) => onItemsChange("certifications", items)}
          getLabel={(item) => item.title}
          itemId={(item) => item.id}
        />
      </div>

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

export default EditorPanel;
