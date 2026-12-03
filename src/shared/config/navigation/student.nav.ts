import { ClipboardList } from "lucide-react";
import type { NavSection } from "./types";

export const studentNav: NavSection[] = [
  {
    label: "Dashboard",
    items: [
      {
        label: "Evaluations",
        href: "/student/evaluations",
        icon: ClipboardList,
      },
    ],
  },
];
