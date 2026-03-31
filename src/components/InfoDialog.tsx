import type { ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";

interface InfoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: ReactNode;
}

export function InfoDialog({
  open,
  onOpenChange,
  title,
  description,
}: InfoDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl w-[95%] bg-white">
        <DialogHeader className="mb-2">
          <DialogTitle className="text-card-foreground">
            {title}
          </DialogTitle>
        </DialogHeader>
        {description && (
          <DialogDescription className="text-muted-foreground">
            {description}
          </DialogDescription>
        )}
      </DialogContent>
    </Dialog>
  );
}


