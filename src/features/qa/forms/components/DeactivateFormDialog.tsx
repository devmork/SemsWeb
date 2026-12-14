import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Form } from "../types";

interface DeactivateFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  form?: Form | null;
  onConfirm: (id: number) => void;
  isPending?: boolean;
  /** The form has an ongoing session; deactivation is blocked. */
  hasActiveSession?: boolean;
  /** The active-session check is still running; confirm stays disabled. */
  isCheckingActiveSession?: boolean;
}

export function DeactivateFormDialog({
  open,
  onOpenChange,
  form = null,
  onConfirm,
  isPending = false,
  hasActiveSession = false,
  isCheckingActiveSession = false,
}: DeactivateFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Deactivate Form</DialogTitle>
          <DialogDescription>
            Are you sure you want to deactivate{" "}
            <span className="font-medium text-foreground">
              {form?.title ?? "this form"}
            </span>
            ? It will no longer be available for new sessions. Its categories
            and questions are kept.
          </DialogDescription>
        </DialogHeader>
        {isCheckingActiveSession ? (
          <p className="mt-4 text-sm text-muted-foreground">
            Checking for active sessions…
          </p>
        ) : null}
        {hasActiveSession ? (
          <p
            role="alert"
            className="mt-4 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
            This form has an active session and cannot be deactivated. End
            or delete the active session first.
          </p>
        ) : null}
        <DialogFooter className="mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            className="bg-amber-400 font-medium text-amber-950 hover:bg-amber-500"
            disabled={
              isPending || !form || hasActiveSession || isCheckingActiveSession
            }
            onClick={() => form && onConfirm(form.formId)}
          >
            {isCheckingActiveSession
              ? "Checking…"
              : isPending
                ? "Deactivating…"
                : "Deactivate"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
