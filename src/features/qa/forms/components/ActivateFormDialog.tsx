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

interface ActivateFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  form?: Form | null;
  onConfirm: (id: number) => void;
  isPending?: boolean;
}

export function ActivateFormDialog({
  open,
  onOpenChange,
  form = null,
  onConfirm,
  isPending = false,
}: ActivateFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Activate Form</DialogTitle>
          <DialogDescription>
            Are you sure you want to activate{" "}
            <span className="font-medium text-foreground">
              {form?.title ?? "this form"}
            </span>
            ? It will become available for new sessions again.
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
            className="bg-emerald-700 font-medium text-white hover:bg-emerald-800"
            disabled={isPending || !form}
            onClick={() => form && onConfirm(form.formId)}
          >
            {isPending ? "Activating…" : "Activate"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
