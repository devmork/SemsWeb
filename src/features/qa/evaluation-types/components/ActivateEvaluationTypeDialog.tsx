import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { EvaluationType } from "../types";

interface ActivateEvaluationTypeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  evaluationType?: EvaluationType | null;
  onConfirm: (id: number) => void;
  isPending?: boolean;
  error?: string | null;
}

export function ActivateEvaluationTypeDialog({
  open,
  onOpenChange,
  evaluationType = null,
  onConfirm,
  isPending = false,
  error = null,
}: ActivateEvaluationTypeDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Activate Evaluation Type</DialogTitle>
          <DialogDescription>
            Are you sure you want to activate{" "}
            <span className="font-medium text-foreground">
              {evaluationType?.evaluationTypeName ?? "this evaluation type"}
            </span>
            ? It will become available for new forms again.
          </DialogDescription>
        </DialogHeader>
        {error ? (
          <p role="alert" className="text-sm text-destructive">{error}</p>
        ) : null}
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
            className="bg-emerald-700 font-medium text-white hover:bg-emerald-800"
            disabled={isPending || !evaluationType}
            onClick={() =>
              evaluationType && onConfirm(evaluationType.evaluationTypeId)
            }>
            {isPending ? "Activating…" : "Activate"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
