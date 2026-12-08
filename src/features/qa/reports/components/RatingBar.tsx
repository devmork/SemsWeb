import { cn } from "@/shared/lib/utils";
import { remarksForRating, type RatingRemarks } from "../constants";

/** Rating track (1–5 scale); a null rating renders an empty track. */
export function RatingBar({
  rating,
  className,
}: {
  rating: number | null;
  className?: string;
}) {
  const pct =
    rating === null ? 0 : Math.max(0, Math.min(100, (rating / 5) * 100));
  return (
    <div
      className={cn("h-2 overflow-hidden rounded-full bg-muted", className)}
      role="img"
      aria-label={rating === null ? "No responses yet" : `Rated ${rating.toFixed(2)} out of 5`}>
      <div className="h-full rounded-full bg-brand-accent" style={{ width: `${pct}%` }} />
    </div>
  );
}

const REMARK_TONES: Record<RatingRemarks, { pill: string; dot: string }> = {
  Excellent: { pill: "bg-success/10 text-success", dot: "bg-success" },
  Good: { pill: "bg-brand-accent/10 text-brand-accent", dot: "bg-brand-accent" },
  Fair: { pill: "bg-warning/15 text-warning", dot: "bg-warning" },
  Poor: { pill: "bg-destructive/10 text-destructive", dot: "bg-destructive" },
  "Very Poor": { pill: "bg-destructive/15 text-destructive", dot: "bg-destructive" },
};

/** Remark band pill for a rating; unrated rows show an em dash. */
export function RemarksPill({ rating }: { rating: number | null }) {
  const remarks = remarksForRating(rating);
  if (remarks === null) return <span className="text-muted-foreground">—</span>;
  const tone = REMARK_TONES[remarks];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        tone.pill,
      )}>
      <span className={cn("size-1.5 rounded-full", tone.dot)} aria-hidden />
      {remarks}
    </span>
  );
}
