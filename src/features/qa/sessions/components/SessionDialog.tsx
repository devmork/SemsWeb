import { useEffect, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SEMESTERS, semesterLabel } from "@/shared/lib/semester";
import { useEvaluationTypes } from "@/features/qa/evaluation-types";
import { useForms } from "@/features/qa/forms";
import { localInputToUtcIso, utcIsoToLocalInput } from "../utils/datetime";
import { GRADE_LEVEL_OPTIONS, formatGradeLevels } from "../types";
import type { CreateSessionInput, Session, UpdateSessionInput } from "../types";

interface SessionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  session?: Session | null;
  onSubmit: (input: CreateSessionInput | UpdateSessionInput) => void;
  isPending?: boolean;
  submitError?: string | null;
}

interface FormValues {
  formId: string;
  schoolYear: string;
  semester: string;
  yearLevels: number[];
  opensAt: string;
  closesAt: string;
}

export function SessionDialog({
  open,
  onOpenChange,
  session = null,
  onSubmit,
  isPending = false,
  submitError = null,
}: SessionDialogProps) {
  const isEdit = !!session;

  const { data: formsPage } = useForms({ page: 1, pageSize: 100 });
  const forms = useMemo(() => formsPage?.data ?? [], [formsPage]);
  const { data: evaluationTypesPage } = useEvaluationTypes({ page: 1, pageSize: 100 });
  const evaluationTypes = useMemo(
    () => evaluationTypesPage?.data ?? [],
    [evaluationTypesPage],
  );
  const typeNames = useMemo(
    () =>
      new Map(
        evaluationTypes.map((type) => [
          type.evaluationTypeId,
          type.evaluationTypeName,
        ]),
      ),
    [evaluationTypes],
  );
  const activeForms = useMemo(
    () =>
      forms
        .filter((form) => form.status === 1)
        .map((form) => ({
          ...form,
          evaluationTypeName:
            typeNames.get(form.evaluationTypeId) ??
            form.evaluationTypeName ??
            "",
        })),
    [forms, typeNames],
  );

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      formId: "",
      schoolYear: "",
      semester: "",
      yearLevels: [],
      opensAt: "",
      closesAt: "",
    },
  });

  // Reset form fields whenever the dialog opens (create vs edit). This must run
  // in an effect: calling reset() during render updates form state on every
  // render and React aborts with "Too many re-renders" (#301).
  useEffect(() => {
    if (!open) return;
    reset(
      session
        ? {
            formId: String(session.formId),
            schoolYear: session.schoolYear ?? "",
            semester: String(session.semester),
            yearLevels: session.yearLevels ?? [],
            opensAt: utcIsoToLocalInput(session.opensAtUtc),
            closesAt: utcIsoToLocalInput(session.closesAtUtc),
          }
        : {
            formId: "",
            schoolYear: "",
            semester: "",
            yearLevels: [],
            opensAt: "",
            closesAt: "",
          },
    );
  }, [open, session, reset]);

  const onFormSubmit = (values: FormValues) => {
    const opensAtUtc = localInputToUtcIso(values.opensAt);
    const closesAtUtc = localInputToUtcIso(values.closesAt);

    // Mirror the API rule: ClosesAtUtc must be later than OpensAtUtc.
    if (
      opensAtUtc &&
      closesAtUtc &&
      new Date(closesAtUtc) <= new Date(opensAtUtc)
    ) {
      setError("closesAt", {
        type: "range",
        message: "Must be later than Opens At.",
      });
      return;
    }
    clearErrors("closesAt");

    // At least one year level must be targeted.
    if (values.yearLevels.length === 0) {
      setError("yearLevels", {
        type: "required",
        message: "Select at least one year level.",
      });
      return;
    }
    clearErrors("yearLevels");

    const input: CreateSessionInput | UpdateSessionInput = isEdit
      ? {
          schoolYear: values.schoolYear.trim(),
          semester: Number(values.semester),
          yearLevels: values.yearLevels,
          opensAtUtc,
          closesAtUtc,
        }
      : {
          formId: Number(values.formId),
          schoolYear: values.schoolYear.trim(),
          semester: Number(values.semester),
          yearLevels: values.yearLevels,
          opensAtUtc,
          closesAtUtc,
        };
    onSubmit(input);
    // Dialog stays open on failure — parent closes it via onOpenChange(false)
    // only in mutation onSuccess. Closing here would lose form data on error.
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit Session" : "Create Session"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update the session's period and window — the phase follows the window."
              : "Bind a form to a school year, semester, and year level so students can take it."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onFormSubmit)} noValidate>
          <FieldGroup>
            {!isEdit ? (
              <Field data-invalid={!!errors.formId}>
                <FieldLabel htmlFor="session-form">Form</FieldLabel>
                <Controller
                  control={control}
                  name="formId"
                  rules={{ required: "A form is required" }}
                  render={({ field }) => (
                    <Select
                      value={field.value || null}
                      onValueChange={(value) => field.onChange(value ?? "")}
                      disabled={isPending}>
                      <SelectTrigger id="session-form" className="w-full">
                        <SelectValue placeholder="Select an active form">
                          {(value) => {
                            const selected = activeForms.find(
                              (f) => String(f.formId) === String(value),
                            );
                            return selected
                              ? selected.title
                              : "Select an active form";
                          }}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {activeForms.length === 0 ? (
                          <div className="px-2 py-1.5 text-sm text-muted-foreground">
                            No active forms available
                          </div>
                        ) : (
                          activeForms.map((form) => (
                            <SelectItem
                              key={form.formId}
                              value={String(form.formId)}>
                              <span className="flex flex-col">
                                <span>{form.title}</span>
                                <span className="text-xs text-muted-foreground">
                                  {form.evaluationTypeName}
                                </span>
                              </span>
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError errors={[errors.formId]} />
              </Field>
            ) : (
              <Field>
                <FieldLabel htmlFor="session-form-edit">Form</FieldLabel>
                <Input
                  id="session-form-edit"
                  defaultValue={(session as Session).formTitle ?? ""}
                  readOnly
                  disabled={isPending}
                />
                <p className="text-xs text-muted-foreground">
                  The form is fixed once a session is created.
                </p>
              </Field>
            )}

            <Field data-invalid={!!errors.schoolYear}>
              <FieldLabel htmlFor="session-school-year">School Year</FieldLabel>
              <Input
                id="session-school-year"
                placeholder="e.g. 2026-2027"
                disabled={isPending}
                {...register("schoolYear", {
                  required: "School year is required",
                  maxLength: {
                    value: 9,
                    message: "School year must be at most 9 characters",
                  },
                  pattern: {
                    value: /^\d{4}-\d{4}$/,
                    message: "Use the format YYYY-YYYY, for example 2026-2027.",
                  },
                })}
              />
              <FieldError errors={[errors.schoolYear]} />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={!!errors.semester}>
                <FieldLabel htmlFor="session-semester">Semester</FieldLabel>
                <Controller
                  control={control}
                  name="semester"
                  rules={{ required: "Semester is required" }}
                  render={({ field }) => (
                    <Select
                      value={field.value || null}
                      onValueChange={(value) => field.onChange(value ?? "")}
                      disabled={isPending}>
                      <SelectTrigger id="session-semester" className="w-full">
                        <SelectValue placeholder="Select semester">
                          {(value) =>
                            value ? semesterLabel(Number(value)) : "Select semester"
                          }
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {SEMESTERS.map((semester) => (
                          <SelectItem
                            key={semester.value}
                            value={String(semester.value)}>
                            {semester.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError errors={[errors.semester]} />
              </Field>

              <Field data-invalid={!!errors.yearLevels}>
                <FieldLabel htmlFor="session-year-levels">
                  Year Levels
                </FieldLabel>
                <Controller
                  control={control}
                  name="yearLevels"
                  rules={{
                    required: {
                      value: true,
                      message: "Select at least one year level.",
                    },
                  }}
                  render={({ field }) => (
                    <Select
                      value={field.value ?? []}
                      onValueChange={(value) => field.onChange(value ?? [])}
                      multiple
                      disabled={isPending}>
                      <SelectTrigger id="session-year-levels" className="w-full">
                        <SelectValue
                          placeholder="Select year levels"
                          title={
                            field.value.length > 0
                              ? formatGradeLevels(field.value)
                              : undefined
                          }>
                          {() =>
                            field.value.length > 0
                              ? formatGradeLevels(field.value)
                              : "Select year levels"
                          }
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {GRADE_LEVEL_OPTIONS.map((grade) => (
                          <SelectItem key={grade.value} value={grade.value}>
                            {grade.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError errors={[errors.yearLevels]} />
              </Field>
            </div>

            <Field data-invalid={!!errors.opensAt}>
              <FieldLabel htmlFor="session-opens-at">Opens At</FieldLabel>
              <Input
                id="session-opens-at"
                type="datetime-local"
                disabled={isPending}
                {...register("opensAt")}
              />
              <FieldError errors={[errors.opensAt]} />
            </Field>

            <Field data-invalid={!!errors.closesAt}>
              <FieldLabel htmlFor="session-closes-at">Closes At</FieldLabel>
              <Input
                id="session-closes-at"
                type="datetime-local"
                disabled={isPending}
                {...register("closesAt")}
              />
              <FieldError errors={[errors.closesAt]} />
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
            <Button type="submit" disabled={isPending}>
              {isPending
                ? isEdit
                  ? "Saving…"
                  : "Creating…"
                : isEdit
                  ? "Save Changes"
                  : "Create Session"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
