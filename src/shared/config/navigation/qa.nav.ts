import { Calendar, LayoutTemplate, Tags } from "lucide-react";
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
];
