export function bandClasses(band: string): string {
  const b = band.toLowerCase();
  if (b === "good" || b === "excellent") {
    return "border border-success/20 bg-success/10 text-success";
  }
  if (b === "fair") {
    return "border border-warning/20 bg-warning/10 text-warning";
  }
  // Poor / Very Poor — muted
  return "border border-muted bg-muted text-muted-foreground";
}
