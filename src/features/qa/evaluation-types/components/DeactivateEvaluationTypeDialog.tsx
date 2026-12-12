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

interface DeactivateEvaluationTypeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  evaluationType?: EvaluationType | null;
  onConfirm: (id: number) => void;
  isPending?: boolean;
  error?: string | null;
}

export function DeactivateEvaluationTypeDialog({
  open,
  onOpenChange,
  evaluationType = null,
  onConfirm,
  isPending = false,
  error = null,
}: DeactivateEvaluationTypeDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Deactivate Evaluation Type</DialogTitle>
          <DialogDescription>
            Are you sure you want to deactivate{" "}
            <span className="font-medium text-foreground">
              {evaluationType?.evaluationTypeName ?? "this evaluation type"}
            </span>
            ? It will no longer be available for new forms. Existing forms and
            results are kept.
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
            className="bg-amber-400 font-medium text-amber-950 hover:bg-amber-500"
            disabled={isPending || !evaluationType}
            onClick={() =>
              evaluationType && onConfirm(evaluationType.evaluationTypeId)
            }>
            {isPending ? "Deactivating…" : "Deactivate"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
