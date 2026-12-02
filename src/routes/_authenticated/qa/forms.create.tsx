import { createFileRoute } from "@tanstack/react-router";
import { FormBuilder } from "@/features/qa/forms";

export const Route = createFileRoute("/_authenticated/qa/forms/create")({
  component: () => <FormBuilder />,
});
