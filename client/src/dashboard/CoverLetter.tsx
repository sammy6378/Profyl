import { useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { formatDistanceToNow, parseISO, isAfter, subDays } from "date-fns";

import {
  useCoverLettersQuery,
  useDeleteCoverLetterMutation,
  type CoverLetter,
} from "@/api/services/cl.s";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  MoreHorizontal,
  Pencil,
  Trash2,
  Mail,
  ArrowRight,
  CalendarDays,
  Building2,
  Briefcase,
  SlidersHorizontal,
  Copy,
} from "lucide-react";
import { useCurrentProfile } from "@/hooks/useCurrentProfile";
import { useToast } from "@/hooks/use-toast";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────
type SortOption = "date_desc" | "date_asc" | "name_asc" | "name_desc";
type DateFilter = "all" | "today" | "week" | "month";

// ─────────────────────────────────────────────────────────────────────────────
// Cover letter snapshot
// ─────────────────────────────────────────────────────────────────────────────
function LetterSnapshot({ letter }: { letter: CoverLetter }) {
  const INNER_W = 480;
  const SCALE = 160 / INNER_W;

  const previewContent = letter.content ? letter.content.slice(0, 320) : null;

  return (
    <div
      className="relative overflow-hidden rounded-t-md bg-white"
      style={{ height: "200px", width: "100%" }}
      aria-hidden="true"
    >
      <div
        style={{
          width: `${INNER_W}px`,
          height: `${200 / SCALE}px`,
          transform: `scale(${SCALE})`,
          transformOrigin: "top left",
          padding: "32px 40px",
          fontFamily: "'Times New Roman', Georgia, serif",
          color: "#111",
          pointerEvents: "none",
          userSelect: "none",
        }}
      >
        {/* Letterhead accent bar */}
        <div
          style={{
            height: "3px",
            width: "40px",
            background: "oklch(0.59 0.245 292)", // --profyl-violet
            borderRadius: "2px",
            marginBottom: "14px",
          }}
        />

        {/* To: block */}
        <div style={{ marginBottom: "12px" }}>
          {letter.company && (
            <div
              style={{
                fontFamily: "'Arial', sans-serif",
                fontSize: "10px",
                fontWeight: "600",
                color: "#0f172a",
                letterSpacing: "0.3px",
              }}
            >
              {letter.company}
            </div>
          )}
          {letter.role && (
            <div
              style={{
                fontFamily: "'Arial', sans-serif",
                fontSize: "9.5px",
                color: "#64748b",
              }}
            >
              {letter.role}
            </div>
          )}
        </div>

        {/* Thin rule */}
        <div
          style={{ borderTop: "0.75px solid #e2e8f0", marginBottom: "10px" }}
        />

        {/* Content or skeleton lines */}
        {previewContent ? (
          <p
            style={{
              fontSize: "9px",
              lineHeight: "1.7",
              color: "#334155",
              margin: 0,
            }}
          >
            {previewContent}
            {letter.content && letter.content.length > 320 ? "…" : ""}
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {[88, 94, 76, 90, 65, 82, 70].map((w, i) => (
              <div
                key={i}
                style={{
                  height: "7px",
                  width: `${w}%`,
                  background: "#e2e8f0",
                  borderRadius: "2px",
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Fade */}
      <div
        className="absolute bottom-0 left-0 right-0 h-16 pointer-events-none"
        style={{
          background:
            "linear-gradient(to bottom, transparent, rgba(255,255,255,0.97))",
        }}
      />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Cover letter card
// ─────────────────────────────────────────────────────────────────────────────
function CoverLetterCard({
  letter,
  onDelete,
}: {
  letter: CoverLetter;
  onDelete: (id: string, title: string) => void;
}) {
  const navigate = useNavigate();
  const {toast} = useToast();

  const created = useMemo(() => {
    try {
      return formatDistanceToNow(parseISO(letter.created_at), {
        addSuffix: true,
      });
    } catch {
      return "—";
    }
  }, [letter.created_at]);

   const handleCopyLink = () => {
      const clUrl = `${window.location.origin}/c/${letter.slug}`;
      navigator.clipboard.writeText(clUrl);
      toast({
              description: "Link Copied",
              variant: "success",
            });
    };

  return (
    <div
      className="group relative flex flex-col rounded-xl border border-border bg-card overflow-hidden cursor-pointer transition-all duration-150 hover:border-primary/40 hover:shadow-md hover:shadow-primary/5"
      onClick={() => navigate(`/dashboard/r/cover-letter/${letter.id}`)}
      tabIndex={0}
      role="button"
      aria-label={`Open ${letter.title}`}
      onKeyDown={(e) =>
        e.key === "Enter" && navigate(`/dashboard/r/cover-letter/${letter.id}`)
      }
    >
      <LetterSnapshot letter={letter} />

      {/* Card footer */}
      <div className="px-4 py-3 border-t border-border bg-background flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          {/* Title */}
          <p className="text-sm font-semibold truncate leading-tight text-foreground">
            {letter.title}
          </p>

          {/* Company + role row */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1">
            {letter.company && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground truncate">
                <Building2 size={10} className="shrink-0" />
                {letter.company}
              </span>
            )}
            {letter.role && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground truncate">
                <Briefcase size={10} className="shrink-0" />
                {letter.role}
              </span>
            )}
          </div>

          {/* Date */}
          <span className="flex items-center gap-1 text-[10px] text-muted-foreground mt-1.5">
            <CalendarDays size={9} />
            {created}
          </span>
        </div>

        {/* Context menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => e.stopPropagation()}
              aria-label="Cover letter options"
            >
              <MoreHorizontal size={14} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/dashboard/r/cover-letter/${letter.id}`);
              }}
            >
              <Pencil size={13} className="mr-2" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuSeparator />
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
                onDelete(letter.id, letter.title);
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
// Skeleton
// ─────────────────────────────────────────────────────────────────────────────
function CardSkeleton() {
  return (
    <div className="rounded-xl border border-border overflow-hidden">
      <Skeleton className="h-50 w-full rounded-none" />
      <div className="px-4 py-3 border-t border-border space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-3 w-1/3" />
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
        <p className="text-sm font-medium mb-1">
          No cover letters match your filters
        </p>
        <p className="text-xs text-muted-foreground">
          Try adjusting your search or filters.
        </p>
      </div>
    );
  }

  return (
    <div className="col-span-full flex flex-col items-center justify-center py-24 text-center">
      {/* Envelope illustration */}
      <div className="relative mb-6 h-14 w-16">
        {/* Envelope body */}
        <div className="absolute inset-0 rounded-md bg-muted border border-border" />
        {/* Envelope flap */}
        <div
          className="absolute top-0 left-0 right-0 h-7 border-b border-border overflow-hidden"
          style={{
            background:
              "linear-gradient(135deg, transparent 50%, hsl(var(--muted)) 50%)",
          }}
        />
        <Mail
          size={18}
          className="absolute bottom-2 left-1/2 -translate-x-1/2 text-muted-foreground"
        />
      </div>

      <p className="text-sm font-semibold mb-1">No cover letters yet</p>
      <p className="text-xs text-muted-foreground mb-5 max-w-xs leading-relaxed">
        Write tailored cover letters for each application. Each one is stored
        here, ready to attach.
      </p>
      <Button asChild size="sm">
        <Link to="/dashboard/r/cover-letter/new">
          Write your first cover letter{" "}
          <ArrowRight size={14} className="ml-1.5" />
        </Link>
      </Button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────────────────────
function CoverLetters() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const {profileId } = useCurrentProfile();
  const {
    data: letters = [],
    isLoading,
    isError,
  } = useCoverLettersQuery({ enabled: !!profileId }, { profileId });
  const deleteMutation = useDeleteCoverLetterMutation();

  const [search, setSearch] = useState("");
  const [company, setCompany] = useState("all");
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("date_desc");

  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    title: string;
  } | null>(null);

  // Unique companies for filter dropdown
  const companies = useMemo(() => {
    const set = new Set(letters.map((l) => l.company).filter(Boolean));
    return Array.from(set).sort();
  }, [letters]);

  // Filtered + sorted list
  const filtered = useMemo(() => {
    let result = [...letters];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (l) =>
          l.title.toLowerCase().includes(q) ||
          l.company?.toLowerCase().includes(q) ||
          l.role?.toLowerCase().includes(q) ||
          l.content?.toLowerCase().includes(q),
      );
    }

    if (company !== "all") {
      result = result.filter((l) => l.company === company);
    }

    if (dateFilter !== "all") {
      const cutoffs = {
        today: subDays(new Date(), 1),
        week: subDays(new Date(), 7),
        month: subDays(new Date(), 30),
      };
      const cutoff = cutoffs[dateFilter as Exclude<DateFilter, "all">];
      result = result.filter((l) => {
        try {
          return isAfter(parseISO(l.created_at), cutoff);
        } catch {
          return false;
        }
      });
    }

    result.sort((a, b) => {
      switch (sortBy) {
        case "date_desc":
          return (
            parseISO(b.created_at).getTime() - parseISO(a.created_at).getTime()
          );
        case "date_asc":
          return (
            parseISO(a.created_at).getTime() - parseISO(b.created_at).getTime()
          );
        case "name_asc":
          return a.title.localeCompare(b.title);
        case "name_desc":
          return b.title.localeCompare(a.title);
        default:
          return 0;
      }
    });

    return result;
  }, [letters, search, company, dateFilter, sortBy]);

  const hasFilters =
    search.trim() !== "" || company !== "all" || dateFilter !== "all";

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
       toast({
         description: `"${deleteTarget.title}" deleted`,
         variant: "success",
       });
    } catch {
       toast({
         description: "Could not delete cover letter. Try again.",
         variant: "destructive",
       });
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Cover Letters</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {letters.length > 0
              ? `${letters.length} cover letter${letters.length === 1 ? "" : "s"}${
                  companies.length > 0
                    ? ` · ${companies.length} ${companies.length === 1 ? "company" : "companies"}`
                    : ""
                }`
              : "Tailored letters for every application."}
          </p>
        </div>
        <Button
          size="sm"
          className="shrink-0"
          onClick={() => navigate("/dashboard/r/cover-letter/new")}
        >
          <Plus size={14} className="mr-1.5" />
          New letter
        </Button>
      </div>

      {/* Filter bar — only if there's something to filter */}
      {(letters.length > 0 || hasFilters) && (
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
              placeholder="Search by title, company or role…"
              className="h-9 pl-8 text-sm"
            />
          </div>

          {/* Company filter — only if multiple companies exist */}
          {companies.length > 1 && (
            <Select value={company} onValueChange={setCompany}>
              <SelectTrigger className="h-9 w-37.5 text-sm">
                <Building2
                  size={13}
                  className="mr-1.5 text-muted-foreground shrink-0"
                />
                <SelectValue placeholder="Company" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All companies</SelectItem>
                {companies.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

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
              <SelectValue placeholder="Date" />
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
              <SlidersHorizontal
                size={13}
                className="mr-1.5 text-muted-foreground shrink-0"
              />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date_desc">Created: newest</SelectItem>
              <SelectItem value="date_asc">Created: oldest</SelectItem>
              <SelectItem value="name_asc">Title: A → Z</SelectItem>
              <SelectItem value="name_desc">Title: Z → A</SelectItem>
            </SelectContent>
          </Select>

          {/* Clear */}
          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              className="h-9 text-muted-foreground px-3"
              onClick={() => {
                setSearch("");
                setCompany("all");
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
            Failed to load cover letters.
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
            filtered.map((letter) => (
              <CoverLetterCard
                key={letter.id}
                letter={letter}
                onDelete={(id, title) => setDeleteTarget({ id, title })}
              />
            ))
          )}
        </div>
      )}

      {/* Result count */}
      {!isLoading && hasFilters && filtered.length > 0 && (
        <p className="text-xs text-muted-foreground mt-4">
          Showing {filtered.length} of {letters.length} cover letter
          {letters.length === 1 ? "" : "s"}
        </p>
      )}

      {/* Delete confirmation */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete "{deleteTarget?.title}"?</AlertDialogTitle>
            <AlertDialogDescription>
              This cover letter will be permanently deleted. Any applications
              it's linked to won't be affected.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleDeleteConfirm}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? "Deleting…" : "Delete letter"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default CoverLetters;
