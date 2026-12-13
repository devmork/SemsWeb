import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { EvaluationType, CreateEvaluationTypeInput } from "../types";

interface EvaluationTypeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  evaluationType?: EvaluationType | null;
  /** All existing types, used to flag a duplicate name before submit. */
  existingTypes?: EvaluationType[];
  /** True while `existingTypes` is still loading; submit stays blocked. */
  isExistingTypesLoading?: boolean;
  onSubmit: (input: CreateEvaluationTypeInput) => void;
  isPending?: boolean;
  submitError?: string | null;
}

const DUPLICATE_NAME_MESSAGE =
  "An evaluation type with this name already exists.";

function normalizeName(value: string): string {
  return value.trim().toLowerCase();
}

interface FormValues {
  evaluationTypeName: string;
}

export function EvaluationTypeDialog({
  open,
  onOpenChange,
  evaluationType = null,
  existingTypes = [],
  isExistingTypesLoading = false,
  onSubmit,
  isPending = false,
  submitError = null,
}: EvaluationTypeDialogProps) {
  const isEdit = !!evaluationType;

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: { evaluationTypeName: "" },
  });

  const watchedName =
    useWatch({ control, name: "evaluationTypeName" }) ?? "";
  const isNameTaken = (value: string): boolean =>
    existingTypes.some(
      (type) =>
        // Ignore optimistic temp rows (negative ids) from an in-flight
        // create — they'd otherwise flag the submitted name as a duplicate
        // of itself while the request is pending.
        type.evaluationTypeId > 0 &&
        type.evaluationTypeId !== evaluationType?.evaluationTypeId &&
        normalizeName(type.evaluationTypeName) === normalizeName(value),
    );
  const isDuplicateName =
    watchedName.trim() !== "" && isNameTaken(watchedName);

  useEffect(() => {
    if (open) {
      reset({
        evaluationTypeName: evaluationType?.evaluationTypeName ?? "",
      });
    }
  }, [open, evaluationType, reset]);

  const onFormSubmit = (values: FormValues) => {
    if (isExistingTypesLoading || isNameTaken(values.evaluationTypeName))
      return;
    onSubmit({ evaluationTypeName: values.evaluationTypeName.trim() });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit Evaluation Type" : "Add Evaluation Type"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update the name of this evaluation type."
              : "Create a new evaluation type to group categories and questions."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onFormSubmit)} noValidate>
          <FieldGroup>
            <Field
              data-invalid={!!errors.evaluationTypeName || isDuplicateName}>
              <FieldLabel htmlFor="evaluation-type-name">Name</FieldLabel>
              <Input
                id="evaluation-type-name"
                placeholder="e.g. Teaching Effectiveness"
                autoFocus
                disabled={isPending}
                {...register("evaluationTypeName", {
                  required: "Name is required",
                  maxLength: {
                    value: 100,
                    message: "Name must be at most 100 characters",
                  },
                  validate: (value) => {
                    if (value.trim().length === 0) return "Name is required";
                    if (isNameTaken(value)) return DUPLICATE_NAME_MESSAGE;
                    return true;
                  },
                })}
              />
              <FieldError errors={[errors.evaluationTypeName]} />
              {isDuplicateName && !errors.evaluationTypeName ? (
                <p role="alert" className="text-sm text-destructive">
                  {DUPLICATE_NAME_MESSAGE}
                </p>
              ) : null}
            </Field>
          </FieldGroup>
          {submitError ? (
            <p role="alert" className="mt-4 text-sm text-destructive">
              {submitError}
            </p>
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
              type="submit"
              disabled={
                isPending || isDuplicateName || isExistingTypesLoading
              }>
              {isPending
                ? isEdit
                  ? "Saving…"
                  : "Creating…"
                : isEdit
                  ? "Save Changes"
                  : "Create Evaluation Type"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
