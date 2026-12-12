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
}

export function DeactivateFormDialog({
  open,
  onOpenChange,
  form = null,
  onConfirm,
  isPending = false,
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
            disabled={isPending || !form}
            onClick={() => form && onConfirm(form.formId)}
          >
            {isPending ? "Deactivating…" : "Deactivate"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
