import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

interface UpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  feature?: string;
  limit?: number;
}

export function UpgradeModal({
  open,
  onOpenChange,
  feature = "Resumes",
  limit = 2,
}: UpgradeModalProps) {
  const navigate = useNavigate();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <span className="text-yellow-500">⚠️</span>
            Plan Limit Reached
          </DialogTitle>
          <DialogDescription className="text-base pt-2">
            You've reached the maximum number of {feature} allowed on your
            current plan.
          </DialogDescription>
        </DialogHeader>

        <div className="bg-muted p-4 rounded-lg my-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Current Plan</span>
            <span className="text-sm">Free</span>
          </div>
          <div className="flex justify-between items-center mt-2">
            <span className="text-sm font-medium">{feature} Limit</span>
            <span className="text-sm">
              {limit} {feature}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5 mt-2">
            <div
              className="bg-yellow-500 h-2.5 rounded-full"
              style={{ width: "100%" }}
            ></div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Upgrade to unlock unlimited {feature} and more features!
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-green-500">✓</span>
            <span>Unlimited {feature}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-green-500">✓</span>
            <span>Priority support</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-green-500">✓</span>
            <span>Advanced features</span>
          </div>
        </div>

        <DialogFooter className="sm:justify-between gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Maybe Later
          </Button>
          <Button
            onClick={() => {
              navigate("dashboard/user/billing");
              onOpenChange(false);
            }}
            className="bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
          >
            Upgrade Now
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
