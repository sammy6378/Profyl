import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FileText, ArrowRight, CheckCircle2 } from "lucide-react";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const INCLUDED = [
  "Your name, title & contact info",
  "Career objective from your bio",
  "All work experience entries",
  "Education & certifications",
  "Skills & projects",
];

export function ResumeReadyDialog({ open, onOpenChange }: Props) {
  const navigate = useNavigate();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm p-0 overflow-hidden gap-0">
        {/* Top accent strip */}
        <div className="h-1.5 w-full bg-linear-to-r from-primary via-primary/70 to-accent" />

        <div className="px-6 pt-6 pb-7 flex flex-col gap-5">
          {/* Icon */}
          <div className="h-11 w-11 rounded-xl bg-primary/10 flex items-center justify-center">
            <FileText size={20} className="text-primary" />
          </div>

          <DialogHeader className="gap-1 p-0 text-left">
            <DialogTitle className="text-lg font-bold tracking-tight">
              Profile complete
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground leading-relaxed">
              Your details are saved. Create your first resume — it's already
              pre-filled.
            </DialogDescription>
          </DialogHeader>

          {/* What's included */}
          <ul className="space-y-2">
            {INCLUDED.map((item) => (
              <li
                key={item}
                className="flex items-center gap-2.5 text-sm text-foreground/80"
              >
                <CheckCircle2 size={14} className="text-primary shrink-0" />
                {item}
              </li>
            ))}
          </ul>

          {/* Actions */}
          <div className="flex flex-col gap-2 pt-1">
            <Button
              className="w-full justify-between pr-3"
              onClick={() => {
                onOpenChange(false);
                navigate("/dashboard/resumes/new");
              }}
            >
              Create my first resume
              <ArrowRight size={15} />
            </Button>
            <Button
              variant="ghost"
              className="w-full text-muted-foreground text-sm h-8"
              onClick={() => onOpenChange(false)}
            >
              Do this later
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
