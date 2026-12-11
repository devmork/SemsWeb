import { ArrowRight, Building2, CheckCircle2, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { StudentEvaluation } from "../types";
import { Link } from "@tanstack/react-router";
import { semesterLabel } from "@/shared/lib/semester";

interface FacilityEvaluationCardProps {
  evaluation: StudentEvaluation;
  /** Evaluation type name from the backend; falls back to the target kind. */
  typeLabel?: string | undefined;
}

export function FacilityEvaluationCard({
  evaluation,
  typeLabel,
}: FacilityEvaluationCardProps) {
  const isCompleted = evaluation.isCompleted;

  return (
    <Card className="gap-4 shadow-sm flex min-w-0 flex-col justify-between">
      <CardHeader className="flex flex-wrap items-start justify-between gap-2 pb-2">
        <Badge className="max-w-full break-words border-none bg-success/10 text-success hover:bg-success/20">
          <Building2 className="mr-1 size-3" aria-hidden="true" />
          {typeLabel ?? "Facility"}
        </Badge>
        {isCompleted ? (
          <Badge className="max-w-full break-words border-none bg-success/10 text-success hover:bg-success/20">
            <CheckCircle2 className="mr-1 size-3" aria-hidden="true" />
            Submitted
          </Badge>
        ) : (
          <Badge className="max-w-full break-words border-none bg-warning/10 text-warning hover:bg-warning/20">
            <Clock className="mr-1 size-3" aria-hidden="true" />
            Pending
          </Badge>
        )}
      </CardHeader>

      <CardContent className="flex min-w-0 flex-1 flex-col gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <CardTitle className="text-lg font-bold leading-tight text-foreground break-words">
            {evaluation.facilityName}
          </CardTitle>
          <p className="break-words text-sm font-medium text-brand-accent">
            {evaluation.schoolYear} · {semesterLabel(evaluation.term)}
          </p>
        </div>
      </CardContent>

      <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t pt-4 mt-auto">
        {evaluation.closesAtUtc ? (
          <p className="min-w-0 break-words text-xs text-muted-foreground">
            Deadline:{" "}
            {new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(new Date(evaluation.closesAtUtc))}
          </p>
        ) : (
          <span />
        )}
        {!isCompleted ? (
          <Link
            to="/student/evaluate/$evaluateId"
            params={{ evaluateId: evaluation.facilityId!.toString() }}
            search={{
              type: "facility",
              sessionId: evaluation.sessionId!,
            }}
            className={buttonVariants({ className: "w-full sm:w-auto" })}>
            Start Evaluation
            <ArrowRight data-icon="inline-end" aria-hidden="true" />
          </Link>
        ) : null}
      </CardFooter>
    </Card>
  );
}
