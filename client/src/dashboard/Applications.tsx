import { useEffect, useState } from "react";
import {
  DragDropContext,
  Droppable,
  Draggable,
  type DropResult,
} from "@hello-pangea/dnd";
import {
  Plus,
  Briefcase,
  Calendar,
  MapPin,
  ExternalLink,
  MoreVertical,
  GripVertical,
  Link2,
  FileText,
  Mail,
} from "lucide-react";
import { format } from "date-fns";
import { useForm } from "react-hook-form";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";

import {
  useApplicationsQuery,
  useCreateApplicationMutation,
  useUpdateApplicationMutation,
  useDeleteApplicationMutation,
  type Application,
  type ApplicationStatus,
} from "@/api/services/applications.s";
import { useCoverLetterQuery, useCoverLettersQuery } from "@/api/services/cl.s";
import { useResumesQuery } from "@/api/services/resume.s";
import { useCurrentProfile } from "@/hooks/useCurrentProfile";
import { useToast } from "@/hooks/use-toast";

// ─────────────────────────────────────────────────────────────────────────────
// Status config
// ─────────────────────────────────────────────────────────────────────────────
type StatusConfig = {
  id: ApplicationStatus;
  label: string;
  dotColor: string; // tailwind bg-* for the status dot
  pillClass: string; // badge pill styling
  columnClass: string; // column header accent
  emptyLabel: string;
};

const STATUS_CONFIG: StatusConfig[] = [
  {
    id: "DRAFT",
    label: "Draft",
    dotColor: "bg-slate-400",
    pillClass: "bg-slate-100 text-slate-600 border-slate-200",
    columnClass: "border-t-slate-300",
    emptyLabel: "Drafts live here",
  },
  {
    id: "APPLIED",
    label: "Applied",
    dotColor: "bg-blue-500",
    pillClass: "bg-blue-50 text-blue-700 border-blue-200",
    columnClass: "border-t-blue-400",
    emptyLabel: "Applications sent",
  },
  {
    id: "REVIEWING",
    label: "Reviewing",
    dotColor: "bg-violet-500",
    pillClass: "bg-violet-50 text-violet-700 border-violet-200",
    columnClass: "border-t-violet-400",
    emptyLabel: "Under review",
  },
  {
    id: "INTERVIEW",
    label: "Interview",
    dotColor: "bg-amber-500",
    pillClass: "bg-amber-50 text-amber-700 border-amber-200",
    columnClass: "border-t-amber-400",
    emptyLabel: "Interviews scheduled",
  },
  {
    id: "OFFER",
    label: "Offer",
    dotColor: "bg-emerald-500",
    pillClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    columnClass: "border-t-emerald-400",
    emptyLabel: "Offers received",
  },
  {
    id: "REJECTED",
    label: "Rejected",
    dotColor: "bg-red-400",
    pillClass: "bg-red-50 text-red-600 border-red-200",
    columnClass: "border-t-red-400",
    emptyLabel: "Not this time",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────
type AppFormData = {
  company: string;
  role: string;
  resume_id: string;
  cover_letter_id: string;
  source: string;
  job_url: string;
  location: string;
  notes: string;
  applied_at: string;
};

// ─────────────────────────────────────────────────────────────────────────────
// Application card
// ─────────────────────────────────────────────────────────────────────────────
function AppCard({
  app,
  index,
  onEdit,
  onDelete,
  onStatusChange,
}: {
  app: Application;
  index: number;
  onEdit: (a: Application) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, s: ApplicationStatus) => void;
}) {
  const cfg = STATUS_CONFIG.find((s) => s.id === app.status)!;

  return (
    <Draggable draggableId={app.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          className={cn(
            "group relative rounded-lg border border-border bg-card p-3.5",
            "transition-all duration-150",
            "hover:border-primary/30 hover:shadow-sm hover:shadow-primary/5",
            snapshot.isDragging &&
              "shadow-lg shadow-primary/10 border-primary/40 rotate-[0.8deg] scale-[1.01]",
          )}
        >
          {/* Drag handle */}
          <div
            {...provided.dragHandleProps}
            className="absolute top-3 left-2 opacity-0 group-hover:opacity-40 transition-opacity cursor-grab active:cursor-grabbing"
          >
            <GripVertical size={13} className="text-muted-foreground" />
          </div>

          {/* Card header */}
          <div className="flex items-start justify-between gap-2 pl-3">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold leading-tight truncate">
                {app.role}
              </p>
              <p className="text-xs text-muted-foreground truncate mt-0.5 font-medium">
                {app.company}
              </p>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity -mr-1"
                >
                  <MoreVertical size={12} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-36">
                <DropdownMenuItem onClick={() => onEdit(app)}>
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={() => onDelete(app.id)}
                >
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Meta row */}
          <div className="mt-2 pl-3 flex flex-col gap-1">
            {app.location && (
              <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <MapPin size={9} className="shrink-0" />
                {app.location}
              </span>
            )}
            {app.applied_at && (
              <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <Calendar size={9} className="shrink-0" />
                {format(new Date(app.applied_at), "MMM d, yyyy")}
              </span>
            )}
            {app.job_url && (
              <a
                href={app.job_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-1.5 text-[11px] text-primary hover:underline"
              >
                <ExternalLink size={9} className="shrink-0" />
                View posting
              </a>
            )}
          </div>

          {/* Notes preview */}
          {app.notes && (
            <p className="mt-2 pl-3 text-[11px] text-muted-foreground line-clamp-2 leading-relaxed">
              {app.notes}
            </p>
          )}

          {/* Status selector */}
          <div className="mt-3 pl-3 pt-2.5 border-t border-border">
            <Select
              value={app.status}
              onValueChange={(v) =>
                onStatusChange(app.id, v as ApplicationStatus)
              }
            >
              <SelectTrigger className="h-7 text-[11px] px-2 gap-1.5 border-0 bg-muted/50 hover:bg-muted transition-colors">
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full shrink-0",
                    cfg.dotColor,
                  )}
                />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_CONFIG.map((s) => (
                  <SelectItem key={s.id} value={s.id} className="text-xs">
                    <span className="flex items-center gap-2">
                      <span
                        className={cn("h-1.5 w-1.5 rounded-full", s.dotColor)}
                      />
                      {s.label}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}
    </Draggable>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Kanban column skeleton
// ─────────────────────────────────────────────────────────────────────────────
function ColumnSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      {[80, 110, 65].map((h, i) => (
        <Skeleton key={i} className="w-full rounded-lg" style={{ height: h }} />
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Application form dialog — responsive sheet-like layout
// ─────────────────────────────────────────────────────────────────────────────
function AppFormDialog({
  open,
  onOpenChange,
  editingApp,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  editingApp: Application | null;
}) {
  const { profileId } = useCurrentProfile();
  const { toast } = useToast();

  const { data: resumes = [] } = useResumesQuery(
    { enabled: !!profileId },
    { profileId },
  );
  const { data: coverLetters = [] } = useCoverLettersQuery(
    { enabled: !!profileId },
    { profileId },
  );

  const createMut = useCreateApplicationMutation();
  const updateMut = useUpdateApplicationMutation();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AppFormData>({
    defaultValues: {
      company: editingApp?.company ?? "",
      role: editingApp?.role ?? "",
      resume_id: editingApp?.resume_id ?? "",
      cover_letter_id: editingApp?.cover_letter_id ?? "none",
      source: editingApp?.source ?? "",
      job_url: editingApp?.job_url ?? "",
      location: editingApp?.location ?? "",
      notes: editingApp?.notes ?? "",
      applied_at: editingApp?.applied_at
        ? editingApp.applied_at.split("T")[0]
        : new Date().toISOString().split("T")[0],
    },
  });

  // Reset when editingApp changes
  useEffect(() => {
    reset({
      company: editingApp?.company ?? "",
      role: editingApp?.role ?? "",
      resume_id: editingApp?.resume_id ?? "",
      cover_letter_id: editingApp?.cover_letter_id ?? "none",
      source: editingApp?.source ?? "",
      job_url: editingApp?.job_url ?? "",
      location: editingApp?.location ?? "",
      notes: editingApp?.notes ?? "",
      applied_at: editingApp?.applied_at
        ? editingApp.applied_at.split("T")[0]
        : new Date().toISOString().split("T")[0],
    });
  }, [editingApp, reset]);

  const selectedCLId = watch("cover_letter_id");
  const { data: selectedCL } = useCoverLetterQuery(
    selectedCLId && selectedCLId !== "none" ? selectedCLId : undefined,
    { enabled: !!selectedCLId && selectedCLId !== "none" },
  );

  // Auto-fill company + role from cover letter
  useEffect(() => {
    if (selectedCL) {
      if (selectedCL.company) setValue("company", selectedCL.company);
      if (selectedCL.role) setValue("role", selectedCL.role);
    }
  }, [selectedCL, setValue]);

  const isPending = createMut.isPending || updateMut.isPending;

  const onSubmit = async (data: AppFormData) => {
    try {
      const payload = {
        profile_id: profileId!,
        resume_id: data.resume_id,
        cover_letter_id:
          data.cover_letter_id === "none" ? "" : data.cover_letter_id,
        company: data.company,
        role: data.role,
        source: data.source,
        job_url: data.job_url,
        location: data.location,
        notes: data.notes,
        applied_at: data.applied_at,
      };

      if (editingApp) {
        await updateMut.mutateAsync({ id: editingApp.id, payload });
        toast({
          description: "Application updated",
          variant: "success",
        });
      } else {
        await createMut.mutateAsync({ ...payload, status: "APPLIED" });
        toast({
          description: "Application added",
          variant: "success",
        });
      }
      onOpenChange(false);
    } catch {
      toast({
        description: editingApp
          ? "Failed to update"
          : "Failed to create application",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "flex flex-col gap-0 p-0 overflow-hidden",
          // responsive: full screen on mobile, capped on desktop
          "w-full max-w-none sm:max-w-140",
          "max-h-dvh sm:max-h-[92vh]",
          "rounded-none sm:rounded-xl",
        )}
      >
        {/* Sticky header */}
        <DialogHeader className="px-5 pt-5 pb-4 border-b border-border shrink-0">
          <DialogTitle className="text-base font-semibold">
            {editingApp ? "Edit application" : "Add application"}
          </DialogTitle>
          {!editingApp && (
            <p className="text-xs text-muted-foreground mt-0.5">
              Track a new job application across its full lifecycle.
            </p>
          )}
        </DialogHeader>

        {/* Scrollable form body */}
        <div className="flex-1 overflow-y-auto">
          <form id="app-form" onSubmit={handleSubmit(onSubmit)}>
            <div className="px-5 py-5 space-y-5">
              {/* ── Job info ── */}
              <Section icon={<Briefcase size={13} />} title="Job info">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field
                    label="Company"
                    required
                    error={errors.company?.message}
                  >
                    <Input
                      {...register("company", { required: "Required" })}
                      placeholder="Safaricom"
                      className="h-9 text-sm"
                    />
                  </Field>
                  <Field label="Role" required error={errors.role?.message}>
                    <Input
                      {...register("role", { required: "Required" })}
                      placeholder="Senior Software Engineer"
                      className="h-9 text-sm"
                    />
                  </Field>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                  <Field label="Location">
                    <Input
                      {...register("location")}
                      placeholder="Nairobi / Remote"
                      className="h-9 text-sm"
                    />
                  </Field>
                  <Field label="Date applied">
                    <Input
                      type="date"
                      {...register("applied_at")}
                      className="h-9 text-sm"
                    />
                  </Field>
                </div>
              </Section>

              <Separator />

              {/* ── Source ── */}
              <Section icon={<Link2 size={13} />} title="Source">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field label="Found via">
                    <Input
                      {...register("source")}
                      placeholder="LinkedIn, referral, careers page…"
                      className="h-9 text-sm"
                    />
                  </Field>
                  <Field label="Job URL">
                    <Input
                      type="url"
                      {...register("job_url")}
                      placeholder="https://…"
                      className="h-9 text-sm"
                    />
                  </Field>
                </div>
              </Section>

              <Separator />

              {/* ── Documents ── */}
              <Section icon={<FileText size={13} />} title="Documents">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field label="Resume" required>
                    <Select
                      value={watch("resume_id")}
                      onValueChange={(v) => setValue("resume_id", v)}
                    >
                      <SelectTrigger className="h-9 text-sm">
                        <SelectValue placeholder="Select resume…" />
                      </SelectTrigger>
                      <SelectContent>
                        {resumes.length === 0 ? (
                          <SelectItem value="" disabled>
                            No resumes yet
                          </SelectItem>
                        ) : (
                          resumes.map((r) => (
                            <SelectItem
                              key={r.id}
                              value={r.id}
                              className="text-sm"
                            >
                              {r.name}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    {!watch("resume_id") && (
                      <p className="text-xs text-muted-foreground mt-1">
                        A resume is required to track an application.
                      </p>
                    )}
                  </Field>

                  <Field label="Cover letter">
                    <Select
                      value={watch("cover_letter_id")}
                      onValueChange={(v) => setValue("cover_letter_id", v)}
                    >
                      <SelectTrigger className="h-9 text-sm">
                        <SelectValue placeholder="Select cover letter…" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none" className="text-sm">
                          None
                        </SelectItem>
                        {coverLetters.map((cl) => (
                          <SelectItem
                            key={cl.id}
                            value={cl.id}
                            className="text-sm"
                          >
                            {cl.title}
                            {cl.company ? ` · ${cl.company}` : ""}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {selectedCL && (
                      <p className="flex items-center gap-1 text-[11px] text-primary mt-1.5">
                        <Mail size={10} />
                        Auto-filled from cover letter
                      </p>
                    )}
                  </Field>
                </div>
              </Section>

              <Separator />

              {/* ── Notes ── */}
              <Section icon={<FileText size={13} />} title="Notes">
                <Textarea
                  {...register("notes")}
                  rows={4}
                  className="text-sm resize-none leading-relaxed"
                  placeholder="Referral contact, interview notes, things to follow up on…"
                />
              </Section>
            </div>
          </form>
        </div>

        {/* Sticky footer actions */}
        <div className="px-5 py-4 border-t border-border flex items-center justify-end gap-2 shrink-0 bg-background">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            form="app-form"
            type="submit"
            size="sm"
            disabled={isPending}
            className="min-w-32.5"
          >
            {isPending ? (
              <span className="flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                Saving…
              </span>
            ) : editingApp ? (
              "Update application"
            ) : (
              "Add application"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Small helpers for the form
function Section({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center gap-1.5 mb-3">
        <span className="text-muted-foreground">{icon}</span>
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          {title}
        </p>
      </div>
      {children}
    </div>
  );
}

function Field({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label className="text-xs text-muted-foreground mb-1.5 block">
        {label}
        {required && <span className="text-destructive ml-0.5">*</span>}
      </Label>
      {children}
      {error && <p className="text-xs text-destructive mt-1">{error}</p>}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Empty state per column
// ─────────────────────────────────────────────────────────────────────────────
function ColumnEmpty({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center px-3">
      <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center mb-2">
        <Briefcase size={14} className="text-muted-foreground" />
      </div>
      <p className="text-[11px] text-muted-foreground leading-relaxed">
        {label}
      </p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Kanban board
// ─────────────────────────────────────────────────────────────────────────────
export function ApplicationsKanban() {
  const { profileId } = useCurrentProfile();
  const { toast } = useToast();
  const { data: applications = [], isLoading } = useApplicationsQuery(
    { enabled: !!profileId },
    { profileId },
  );
  const updateMut = useUpdateApplicationMutation();
  const deleteMut = useDeleteApplicationMutation();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<Application | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const byStatus = (status: ApplicationStatus) =>
    applications.filter((a) => a.status === status);

  const handleDragEnd = async ({
    destination,
    source,
    draggableId,
  }: DropResult) => {
    if (!destination) return;
    if (destination.droppableId === source.droppableId) return;
    try {
      await updateMut.mutateAsync({
        id: draggableId,
        payload: { status: destination.droppableId as ApplicationStatus },
      });
      toast({
        description: "Status updated",
        variant: "success",
      });
    } catch {
      toast({
        description: "Failed to move application",
        variant: "destructive",
      });
    }
  };

  const handleStatusChange = async (id: string, status: ApplicationStatus) => {
    try {
      await updateMut.mutateAsync({ id, payload: { status } });
      toast({ description: "Status updated", variant: "success" });
    } catch {
      toast({ description: "Failed to update status", variant: "destructive" });
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMut.mutateAsync(deleteTarget);
      toast({ description: "Application deleted", variant: "success" });
    } catch {
      toast({ description: "Failed to delete", variant: "destructive" });
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] overflow-hidden">
      {/* ── Page header ── */}
      <div className="px-6 py-5 border-b border-border flex items-start justify-between gap-4 shrink-0">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Applications</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {applications.length > 0
              ? `${applications.length} application${applications.length !== 1 ? "s" : ""} · drag cards to update status`
              : "Track every job application from first draft to offer."}
          </p>
        </div>
        <Button
          size="sm"
          className="shrink-0"
          onClick={() => {
            setEditingApp(null);
            setDialogOpen(true);
          }}
        >
          <Plus size={14} className="mr-1.5" />
          Add application
        </Button>
      </div>

      {/* ── Kanban board ── */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden">
        <div
          className="h-full flex gap-0"
          style={{ minWidth: `${STATUS_CONFIG.length * 220}px` }}
        >
          <DragDropContext onDragEnd={handleDragEnd}>
            {STATUS_CONFIG.map((col, colIdx) => {
              const cards = byStatus(col.id);
              return (
                <div
                  key={col.id}
                  className={cn(
                    "flex flex-col border-r border-border",
                    "flex-1 min-w-52.5 max-w-70",
                    colIdx === 0 && "border-l border-border",
                  )}
                >
                  {/* Column header */}
                  <div
                    className={cn(
                      "px-3 py-3 border-b border-border border-t-2 shrink-0 bg-background",
                      col.columnClass,
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span
                          className={cn("h-2 w-2 rounded-full", col.dotColor)}
                        />
                        <span className="text-xs font-semibold">
                          {col.label}
                        </span>
                      </div>
                      <Badge
                        variant="outline"
                        className="h-5 min-w-5 px-1.5 rounded-full text-[10px] font-semibold border-0 bg-muted text-muted-foreground"
                      >
                        {cards.length}
                      </Badge>
                    </div>
                  </div>

                  {/* Droppable column body */}
                  <Droppable droppableId={col.id}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={cn(
                          "flex-1 overflow-y-auto p-2.5 space-y-2.5 transition-colors",
                          snapshot.isDraggingOver && "bg-primary/3",
                        )}
                      >
                        {isLoading ? (
                          <ColumnSkeleton />
                        ) : cards.length === 0 ? (
                          <ColumnEmpty label={col.emptyLabel} />
                        ) : (
                          cards.map((app, idx) => (
                            <AppCard
                              key={app.id}
                              app={app}
                              index={idx}
                              onEdit={(a) => {
                                setEditingApp(a);
                                setDialogOpen(true);
                              }}
                              onDelete={(id) => setDeleteTarget(id)}
                              onStatusChange={handleStatusChange}
                            />
                          ))
                        )}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              );
            })}
          </DragDropContext>
        </div>
      </div>

      {/* ── Dialogs ── */}
      <AppFormDialog
        open={dialogOpen}
        onOpenChange={(o) => {
          setDialogOpen(o);
          if (!o) setEditingApp(null);
        }}
        editingApp={editingApp}
      />

      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this application?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove the application and its history.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleDeleteConfirm}
              disabled={deleteMut.isPending}
            >
              {deleteMut.isPending ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default ApplicationsKanban;
