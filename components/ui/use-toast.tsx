import * as React from "react";
import { toast as sonnerToast } from "sonner";

interface ToastProps {
  title: string;
  description?: string;
  variant?: "default" | "destructive";
}

export function useToast() {
  const toast = React.useCallback((props: ToastProps) => {
    const { title, description, variant } = props;
    if (variant === "destructive") {
      sonnerToast.error(title, { description });
    } else {
      sonnerToast.success(title, { description });
    }
  }, []);

  return { toast };
}