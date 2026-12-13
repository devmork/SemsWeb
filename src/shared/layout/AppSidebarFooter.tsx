import { useNavigate } from "@tanstack/react-router";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { IconSelector, IconLogout } from "@tabler/icons-react";
import { logout, useAuthStore } from "@/features/auth";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/** Role pill: Admin solid primary, QA brand-blue tint, Student green tint. */
function RoleBadge({ role }: { role: string | null }) {
  switch (role) {
    case "admin":
      return (
        <Badge className="w-fit border-none bg-primary text-primary-foreground">
          Admin
        </Badge>
      );
    case "qa":
      return (
        <Badge className="w-fit border-none bg-brand-accent/10 text-brand-accent hover:bg-brand-accent/20">
          QA
        </Badge>
      );
    case "student":
      return (
        <Badge className="w-fit border-none bg-success/10 text-success hover:bg-success/20">
          Student
        </Badge>
      );
    default:
      return role ? (
        <Badge variant="secondary" className="w-fit capitalize">
          {role}
        </Badge>
      ) : null;
  }
}

export function AppSidebarFooter() {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const { isMobile } = useSidebar();

  const handleLogout = async () => {
    await logout();
    navigate({ to: "/login" });
  };

  if (!user) return null;

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton size="lg" className="aria-expanded:bg-muted" />
            }>
            <Avatar>
              <AvatarFallback>{initials(user.name)}</AvatarFallback>
            </Avatar>
            <div className="grid flex-1 gap-1 text-left text-sm leading-tight">
              <span className="truncate font-medium">{user.name}</span>
              <RoleBadge role={user.role} />
            </div>
            <IconSelector className="ml-auto size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}>
            <DropdownMenuGroup>
              <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                  <Avatar>
                    <AvatarFallback>{initials(user.name)}</AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">{user.name}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </span>
                  </div>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => void handleLogout()}>
                <IconLogout />
                Log out
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
