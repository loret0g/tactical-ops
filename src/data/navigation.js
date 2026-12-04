import { LayoutDashboard, Landmark, CalendarDays } from "lucide-react";

export const navigation = [
  {
    label: "Dashboard",
    mobileLabel: "Inicio",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Territorios",
    mobileLabel: "Territorios",
    path: "/territories",
    icon: Landmark,
  },
  {
    label: "Calendario",
    mobileLabel: "Calendario",
    path: "/calendar",
    icon: CalendarDays,
  },
];
