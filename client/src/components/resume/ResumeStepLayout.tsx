import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type ResumeStepLayoutProps = {
  children: React.ReactNode;
  description: string;
  isFirst?: boolean;
  isLast?: boolean;
  onBack: () => void;
  onNext: () => void;
  title: string;
};

export function ResumeStepLayout({
  children,
  description,
  isFirst,
  isLast,
  onBack,
  onNext,
  title,
}: ResumeStepLayoutProps) {
  return (
    <Card className="rounded-lg">
      <CardHeader className="border-b pb-4">
        <CardTitle className="text-lg font-semibold">{title}</CardTitle>
        <p className="text-sm text-muted-foreground">{description}</p>
      </CardHeader>
      <CardContent className="space-y-6 pt-5">
        {children}
        <div className="flex items-center justify-between border-t pt-5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onBack}
            disabled={isFirst}
          >
            <ArrowLeft size={14} />
            Back
          </Button>
          <Button type="button" size="sm" onClick={onNext}>
            {isLast ? (
              <>
                <CheckCircle2 size={14} />
                Finish
              </>
            ) : (
              <>
                Next
                <ArrowRight size={14} />
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed bg-muted/30 px-4 py-5 text-center text-sm text-muted-foreground">
      {children}
    </div>
  );
}

export function SavedItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-4 rounded-lg border bg-background px-4 py-3",
        className,
      )}
    >
      {children}
    </div>
  );
}
