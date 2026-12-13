import { Calendar, ChartColumn, ClipboardCheck, LayoutTemplate, Tags } from "lucide-react";
import type { NavSection } from "./types";

export const qaNav: NavSection[] = [
  {
    label: "Dashboard",
    items: [
      {
        label: "Evaluation Types",
        href: "/qa/evaluation-types",
        icon: Tags,
      },
      { label: "Forms", href: "/qa/forms", icon: LayoutTemplate },
      { label: "Sessions", href: "/qa/sessions", icon: Calendar },
    ],
  },
  {
    label: "Reports",
    items: [
      {
        label: "Track Evaluation",
        href: "/qa/reports/track",
        icon: ClipboardCheck,
      },
      {
        label: "Evaluation Results",
        href: "/qa/reports/results",
        icon: ChartColumn,
      },
    ],
  },
];
