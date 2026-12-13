import { CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
export interface BulkRegistrationOutcome {
  studentId: number;
  label: string;
  success: boolean;
  emailAccepted: boolean;
  message: string;
}

interface BulkRegisterStudentsResultDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  outcomes: BulkRegistrationOutcome[];
}

export function BulkRegisterStudentsResultDialog({
  open,
  onOpenChange,
  outcomes,
}: BulkRegisterStudentsResultDialogProps) {
  const registered = outcomes.filter((o) => o.success).length;
  const emailsAccepted = outcomes.filter((o) => o.success && o.emailAccepted).length;
  const failed = outcomes.filter((o) => !o.success);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Registration Results</DialogTitle>
          <DialogDescription>
            {registered} of {outcomes.length} student
            {outcomes.length === 1 ? "" : "s"} registered
            {registered > 0
              ? ` — setup emails accepted for ${emailsAccepted}.`
              : "."}
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-64 space-y-2 overflow-y-auto">
          {outcomes.map((outcome) => (
            <div
              key={outcome.studentId}
              className="flex items-start gap-2.5 text-sm">
              {outcome.success ? (
                <CheckCircle2
                  className="mt-0.5 size-4 shrink-0 text-success"
                  aria-hidden="true"
                />
              ) : (
                <XCircle
                  className="mt-0.5 size-4 shrink-0 text-destructive"
                  aria-hidden="true"
                />
              )}
              <div className="min-w-0">
                <p className="font-medium text-foreground">{outcome.label}</p>
                <p className="break-words text-muted-foreground">
                  {outcome.message}
                </p>
              </div>
            </div>
          ))}
        </div>

        {failed.length > 0 ? (
          <p className="text-sm text-muted-foreground">
            {failed.length} student{failed.length === 1 ? "" : "s"} could not
            be registered — fix the issue above and try again.
          </p>
        ) : null}

        <DialogFooter className="mt-6">
          <Button type="button" onClick={() => onOpenChange(false)}>
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
