import { Calendar, FileText, LayoutTemplate, TableProperties, Tags } from "lucide-react";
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
        label: "Evaluations Results",
        href: "/qa/results",
        icon: TableProperties,
      },
      {
        label: "Evaluation Reports",
        href: "/qa/reports",
        icon: FileText,
      },
    ],
  },
];
