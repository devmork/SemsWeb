import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface BulkRegisterStudentsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  count: number;
  onConfirm: () => void;
  isPending?: boolean;
}

export function BulkRegisterStudentsDialog({
  open,
  onOpenChange,
  count,
  onConfirm,
  isPending = false,
}: BulkRegisterStudentsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Register Students</DialogTitle>
          <DialogDescription>
            Create an account for{" "}
            <span className="font-medium text-foreground">
              {count} selected student{count === 1 ? "" : "s"}
            </span>{" "}
            and send each a password setup email to the address on their
            student record.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isPending}>
            Cancel
          </Button>
          <Button
            type="button"
            disabled={isPending || count === 0}
            onClick={onConfirm}>
            {isPending
              ? "Registering…"
              : `Register ${count} student${count === 1 ? "" : "s"}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
