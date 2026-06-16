/* eslint-disable @typescript-eslint/no-explicit-any */
// hooks/useErrorHandler.ts
import { useState } from "react";
import { toast } from "@/hooks/use-toast";

export function useErrorHandler() {
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const handleError = (err: any, context: string) => {
    // Check if it's a 403 error
    if (err?.status === 403 || err?.response?.status === 403) {
      setShowUpgradeModal(true);
      return { showUpgradeModal: true };
    }

    // Handle other errors
    toast({
      title: "Failed",
      description: `Could not ${context}. ${err.message || err}`,
      variant: "destructive",
    });

    return { showUpgradeModal: false };
  };

  return { handleError, showUpgradeModal, setShowUpgradeModal };
}

