import { useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  formatDistanceToNow,
  parseISO,
  isAfter,
  isBefore,
  subDays,
} from "date-fns";
import { cn } from "@/lib/utils";

import {
  useResumesQuery,
  useDeleteResumeMutation,
  type Resume,
} from "@/api/services/resume.s";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

import {
  Plus,
  Search,
  Globe,
  Lock,
  MoreHorizontal,
  Pencil,
  Copy,
  Trash2,
  FileText,
  ArrowRight,
  SlidersHorizontal,
  CalendarDays,
} from "lucide-react";
import { useCurrentProfile } from "@/hooks/useCurrentProfile";
import { useToast } from "@/hooks/use-toast";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────
type SortOption = "modified_desc" | "modified_asc" | "name_asc" | "name_desc";
type VisFilter = "all" | "PUBLIC" | "PRIVATE";
type DateFilter = "all" | "today" | "week" | "month";

// ─────────────────────────────────────────────────────────────────────────────
// Mini A4 snapshot  (purely CSS — no canvas, no image)
// The signature design element: a scaled-down paper card that looks like
// a real resume page, built from the resume's own text data.
// ─────────────────────────────────────────────────────────────────────────────
function ResumeSnapshot({ resume }: { resume: Resume }) {
  // We render the actual text at tiny scale inside a fixed-size container.
  // transform: scale() shrinks the 480px inner "page" into a 160px thumbnail.
  const INNER_W = 480;
  const SCALE = 160 / INNER_W; // ≈ 0.333

  return (
    <div
      className="relative overflow-hidden rounded-t-md bg-white"
      style={{ height: "210px", width: "100%" }}
      aria-hidden="true"
    >
      {/* Scaled page */}
      <div
        style={{
          width: `${INNER_W}px`,
          height: `${210 / SCALE}px`,
          transform: `scale(${SCALE})`,
          transformOrigin: "top left",
          padding: "32px 36px",
          fontFamily: "'Times New Roman', Georgia, serif",
          color: "#111",
          pointerEvents: "none",
          userSelect: "none",
        }}
      >
        {/* Name */}
        <div
          style={{
            fontFamily: "'Arial', sans-serif",
            fontSize: "22px",
            fontWeight: "700",
            marginBottom: "3px",
            letterSpacing: "-0.2px",
            color: "#0f172a",
          }}
        >
          {resume.name || "Untitled Resume"}
        </div>

        {/* Headline */}
        {resume.headline && (
          <div
            style={{
              fontFamily: "'Arial', sans-serif",
              fontSize: "11px",
              color: "#555",
              marginBottom: "6px",
            }}
          >
            {resume.headline}
          </div>
        )}

        {/* Rule */}
        <div style={{ borderTop: "1.5px solid #111", marginBottom: "10px" }} />

        {/* Fake content lines — gives the snapshot texture */}
        {resume.summary_override ? (
          <>
            <SectionLabel label="Career Objective" />
            <FakeText text={resume.summary_override} maxChars={180} />
          </>
        ) : (
          <>
            <SectionLabel label="Career Objective" />
            <FakeLines count={3} />
          </>
        )}

        <SectionLabel label="Experience" mt={10} />
        <FakeLines count={4} />

        <SectionLabel label="Education" mt={10} />
        <FakeLines count={2} />

        <SectionLabel label="Skills" mt={10} />
        <FakeLines count={2} />
      </div>

      {/* Bottom gradient fade — paper goes into shadow */}
      <div
        className="absolute bottom-0 left-0 right-0 h-20 pointer-events-none"
        style={{
          background:
            "linear-gradient(to bottom, transparent, rgba(255,255,255,0.95))",
        }}
      />
    </div>
  );
}

function SectionLabel({ label, mt = 0 }: { label: string; mt?: number }) {
  return (
    <div
      style={{
        fontFamily: "'Arial', sans-serif",
        fontSize: "8px",
        fontWeight: "700",
        textTransform: "uppercase",
        letterSpacing: "0.7px",
        color: "#555",
        marginTop: `${mt}px`,
        marginBottom: "5px",
        paddingBottom: "2px",
        borderBottom: "0.5px solid #ccc",
      }}
    >
      {label}
    </div>
  );
}

function FakeText({ text, maxChars }: { text: string; maxChars: number }) {
  const truncated =
    text.length > maxChars ? text.slice(0, maxChars) + "…" : text;
  return (
    <p style={{ fontSize: "9px", lineHeight: "1.6", color: "#333", margin: 0 }}>
      {truncated}
    </p>
  );
}

function FakeLines({ count }: { count: number }) {
  const widths = [92, 78, 85, 60, 88, 70];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          style={{
            height: "7px",
            width: `${widths[i % widths.length]}%`,
            background: "#e2e8f0",
            borderRadius: "2px",
          }}
        />
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Resume card
// ─────────────────────────────────────────────────────────────────────────────
function ResumeCard({
  resume,
  onDelete,
}: {
  resume: Resume;
  onDelete: (id: string, name: string) => void;
}) {
  const navigate = useNavigate();
  const { toast } = useToast();

  const modified = useMemo(() => {
    try {
      return formatDistanceToNow(parseISO(resume.updated_at), {
        addSuffix: true,
      });
    } catch {
      return "—";
    }
  }, [resume.updated_at]);

  const handleCopyLink = () => {
    const resumeUrl = `${window.location.origin}/r/${resume.slug}`;
    navigator.clipboard.writeText(resumeUrl);
    toast({
      title: "Success",
        description: "Link copied",
        variant: "success",
    });
  };

  return (
    <div
      className="group relative flex flex-col rounded-xl border border-border bg-card overflow-hidden cursor-pointer transition-all duration-150 hover:border-primary/40 hover:shadow-md hover:shadow-primary/5"
      onClick={() => navigate(`/dashboard/resumes/${resume.id}`)}
      tabIndex={0}
      role="button"
      aria-label={`Open ${resume.name}`}
      onKeyDown={(e) =>
        e.key === "Enter" && navigate(`/dashboard/resumes/${resume.id}`)
      }
    >
      {/* Snapshot */}
      <ResumeSnapshot resume={resume} />

      {/* Footer */}
      <div className="px-4 py-3 border-t border-border bg-background flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold truncate leading-tight text-foreground">
            {resume.name}
          </p>
          {resume.headline && (
            <p className="text-xs text-muted-foreground truncate mt-0.5">
              {resume.headline}
            </p>
          )}
          <div className="flex items-center gap-2 mt-1.5">
            <Badge
              variant="outline"
              className={cn(
                "h-5 px-1.5 text-[10px] gap-1 font-medium",
                resume.visibility === "PUBLIC"
                  ? "border-primary/30 text-primary bg-primary/5"
                  : "text-muted-foreground",
              )}
            >
              {resume.visibility === "PUBLIC" ? (
                <>
                  <Globe size={9} />
                  Public
                </>
              ) : (
                <>
                  <Lock size={9} />
                  Private
                </>
              )}
            </Badge>
            <span className="text-[10px] text-muted-foreground flex items-center gap-1">
              <CalendarDays size={9} />
              {modified}
            </span>
          </div>
        </div>

        {/* Context menu — stop propagation so card click doesn't fire */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => e.stopPropagation()}
              aria-label="Resume options"
            >
              <MoreHorizontal size={14} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/dashboard/resumes/${resume.id}`);
              }}
            >
              <Pencil size={13} className="mr-2" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                handleCopyLink();
              }}
            >
              <Copy size={13} className="mr-2" />
              Copy link
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(resume.id, resume.name);
              }}
            >
              <Trash2 size={13} className="mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Skeletons
// ─────────────────────────────────────────────────────────────────────────────
function CardSkeleton() {
  return (
    <div className="rounded-xl border border-border overflow-hidden">
      <Skeleton className="h-52.5 w-full rounded-none" />
      <div className="px-4 py-3 border-t border-border space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-4 w-20" />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Empty state
// ─────────────────────────────────────────────────────────────────────────────
function EmptyState({ hasFilters }: { hasFilters: boolean }) {
  if (hasFilters) {
    return (
      <div className="col-span-full flex flex-col items-center justify-center py-20 text-center">
        <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center mb-4">
          <Search size={20} className="text-muted-foreground" />
        </div>
        <p className="text-sm font-medium text-foreground mb-1">
          No resumes match your filters
        </p>
        <p className="text-xs text-muted-foreground">
          Try adjusting your search or filters.
        </p>
      </div>
    );
  }

  return (
    <div className="col-span-full flex flex-col items-center justify-center py-24 text-center">
      {/* Mini paper stack illustration */}
      <div className="relative mb-6 h-16 w-14">
        <div className="absolute bottom-0 left-2 right-0 h-14 rounded-md bg-muted rotate-3 border border-border" />
        <div className="absolute bottom-0 left-0 right-2 h-14 rounded-md bg-background border border-border flex items-center justify-center">
          <FileText size={22} className="text-muted-foreground" />
        </div>
      </div>
      <p className="text-sm font-semibold text-foreground mb-1">
        No resumes yet
      </p>
      <p className="text-xs text-muted-foreground mb-5 max-w-xs leading-relaxed">
        Build your first resume from your profile data. It'll be pre-filled with
        your experience, skills, and more.
      </p>
      <Button asChild size="sm">
        <Link to="/dashboard/r/builder">
          Build your first resume <ArrowRight size={14} className="ml-1.5" />
        </Link>
      </Button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────────────────────
function Resumes() {
  const navigate = useNavigate();
  const {toast} = useToast();
  const {profileId } = useCurrentProfile();
  const {
    data: resumes = [],
    isLoading,
    isError,
  } = useResumesQuery({ enabled: !!profileId }, { profileId });
  const deleteMutation = useDeleteResumeMutation();

  // Filter + search state
  const [search, setSearch] = useState("");
  const [visFilter, setVisFilter] = useState<VisFilter>("all");
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("modified_desc");

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);

  // ── Filtering & sorting ────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    let result = [...resumes];

    // Search — name + headline + summary
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.headline?.toLowerCase().includes(q) ||
          r.summary_override?.toLowerCase().includes(q),
      );
    }

    // Visibility
    if (visFilter !== "all") {
      result = result.filter((r) => r.visibility === visFilter);
    }

    // Date filter (by updated_at)
    if (dateFilter !== "all") {
      const cutoffs: Record<Exclude<DateFilter, "all">, Date> = {
        today: subDays(new Date(), 1),
        week: subDays(new Date(), 7),
        month: subDays(new Date(), 30),
      };
      const cutoff = cutoffs[dateFilter as Exclude<DateFilter, "all">];
      result = result.filter((r) => {
        try {
          return isAfter(parseISO(r.updated_at), cutoff);
        } catch {
          return false;
        }
      });
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case "modified_desc":
          return isBefore(parseISO(a.updated_at), parseISO(b.updated_at))
            ? 1
            : -1;
        case "modified_asc":
          return isAfter(parseISO(a.updated_at), parseISO(b.updated_at))
            ? 1
            : -1;
        case "name_asc":
          return a.name.localeCompare(b.name);
        case "name_desc":
          return b.name.localeCompare(a.name);
        default:
          return 0;
      }
    });

    return result;
  }, [resumes, search, visFilter, dateFilter, sortBy]);

  const hasFilters =
    search.trim() !== "" || visFilter !== "all" || dateFilter !== "all";

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast({
        title: "Deleted",
        description: `"${deleteTarget.name}" deleted`,
        variant:"destructive"
      });
    } catch {
      toast({
        title: "Failed",
        description: "Could not delete resume. Try again.",
        variant: "destructive",
      });
    } finally {
      setDeleteTarget(null);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-8">
      {/* Page header */}
      <div className="flex items-start justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Resumes</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {resumes.length > 0
              ? `${resumes.length} resume${resumes.length === 1 ? "" : "s"} · ${resumes.filter((r) => r.visibility === "PUBLIC").length} public`
              : "All your resume versions, in one place."}
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => navigate("/dashboard/r/new")}
          className="shrink-0"
        >
          <Plus size={14} className="mr-1.5" />
          New resume
        </Button>
      </div>

      {/* Filter bar */}
      {(resumes.length > 0 || hasFilters) && (
        <div className="flex flex-wrap items-center gap-2 mb-6">
          {/* Search */}
          <div className="relative flex-1 min-w-50 max-w-sm">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search resumes…"
              className="h-9 pl-8 text-sm"
            />
          </div>

          {/* Visibility filter */}
          <Select
            value={visFilter}
            onValueChange={(v) => setVisFilter(v as VisFilter)}
          >
            <SelectTrigger className="h-9 w-32.5 text-sm">
              <SlidersHorizontal
                size={13}
                className="mr-1.5 text-muted-foreground shrink-0"
              />
              <SelectValue placeholder="Visibility" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All visibility</SelectItem>
              <SelectItem value="PUBLIC">
                <span className="flex items-center gap-1.5">
                  <Globe size={12} />
                  Public
                </span>
              </SelectItem>
              <SelectItem value="PRIVATE">
                <span className="flex items-center gap-1.5">
                  <Lock size={12} />
                  Private
                </span>
              </SelectItem>
            </SelectContent>
          </Select>

          {/* Date filter */}
          <Select
            value={dateFilter}
            onValueChange={(v) => setDateFilter(v as DateFilter)}
          >
            <SelectTrigger className="h-9 w-35 text-sm">
              <CalendarDays
                size={13}
                className="mr-1.5 text-muted-foreground shrink-0"
              />
              <SelectValue placeholder="Date modified" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any time</SelectItem>
              <SelectItem value="today">Last 24 hours</SelectItem>
              <SelectItem value="week">Last 7 days</SelectItem>
              <SelectItem value="month">Last 30 days</SelectItem>
            </SelectContent>
          </Select>

          {/* Sort */}
          <Select
            value={sortBy}
            onValueChange={(v) => setSortBy(v as SortOption)}
          >
            <SelectTrigger className="h-9 w-40 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="modified_desc">Modified: newest</SelectItem>
              <SelectItem value="modified_asc">Modified: oldest</SelectItem>
              <SelectItem value="name_asc">Name: A → Z</SelectItem>
              <SelectItem value="name_desc">Name: Z → A</SelectItem>
            </SelectContent>
          </Select>

          {/* Clear filters */}
          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              className="h-9 text-muted-foreground px-3"
              onClick={() => {
                setSearch("");
                setVisFilter("all");
                setDateFilter("all");
              }}
            >
              Clear
            </Button>
          )}
        </div>
      )}

      {/* Grid */}
      {isError ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-sm text-destructive mb-3">
            Failed to load resumes.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.location.reload()}
          >
            Try again
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)
          ) : filtered.length === 0 ? (
            <EmptyState hasFilters={hasFilters} />
          ) : (
            filtered.map((resume) => (
              <ResumeCard
                key={resume.id}
                resume={resume}
                onDelete={(id, name) => setDeleteTarget({ id, name })}
              />
            ))
          )}
        </div>
      )}

      {/* Result count when filtering */}
      {!isLoading && hasFilters && filtered.length > 0 && (
        <p className="text-xs text-muted-foreground mt-4">
          Showing {filtered.length} of {resumes.length} resume
          {resumes.length === 1 ? "" : "s"}
        </p>
      )}

      {/* Delete confirmation dialog */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete "{deleteTarget?.name}"?</AlertDialogTitle>
            <AlertDialogDescription>
              This resume and its shareable link will be permanently removed.
              Applications linked to it won't be affected.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleDeleteConfirm}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? "Deleting…" : "Delete resume"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default Resumes;
