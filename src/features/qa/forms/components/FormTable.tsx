import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ResponsiveTable } from "@/shared/components/ResponsiveTable";
import { IconBan, IconCircleCheck, IconEdit } from "@tabler/icons-react";
import type { Form } from "../types";

interface FormTableProps {
  forms: Form[];
  onEdit?: (form: Form) => void;
  onDeactivate?: (form: Form) => void;
  onActivate?: (form: Form) => void;
  pagination?: ReactNode;
}

export function FormTable({ forms, onEdit, onDeactivate, onActivate, pagination }: FormTableProps) {
  return (
    <ResponsiveTable
      ariaLabel="Evaluation forms"
      minWidth="640px"
      items={forms}
      rowKey={(form) => form.formId}
      pagination={pagination}
      columns={[
        {
          header: "Title",
          primary: true,
          cell: (form) => (
            <span className="font-medium text-foreground">{form.title}</span>
          ),
        },
        {
          header: "Evaluation type",
          cell: (form) => form.evaluationTypeName ?? "—",
        },
        {
          header: "Status",
          cell: (form) =>
            form.status === 1 ? (
              <Badge className="border-none bg-success/10 text-success hover:bg-success/20">
                Active
              </Badge>
            ) : (
              <Badge className="border-none bg-muted text-muted-foreground">
                <span className="size-1.5 rounded-full bg-muted-foreground" aria-hidden="true" />
                Inactive
              </Badge>
            ),
        },
      ]}
      actions={(form) => (
        <>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Edit ${form.title}`}
            onClick={() => onEdit?.(form)}>
            <IconEdit />
          </Button>
          {form.status !== 1 ? (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Activate ${form.title}`}
              className="text-success hover:bg-success/10 hover:text-success"
              onClick={() => onActivate?.(form)}>
              <IconCircleCheck />
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Deactivate ${form.title}`}
              className="text-warning hover:bg-warning/10 hover:text-warning"
              onClick={() => onDeactivate?.(form)}>
              <IconBan />
            </Button>
          )}
        </>
      )}
    />
  );
}
