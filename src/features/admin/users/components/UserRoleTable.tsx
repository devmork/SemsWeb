import type { ReactNode } from "react";
import { ResponsiveTable } from "@/shared/components/ResponsiveTable";
import { cn } from "@/shared/lib/utils";
import type { ManagedUser } from "../types";
import { RoleBadge } from "./RoleBadge";

function StatusPill({ status }: { status: string }) {
  const isActive = status.toLowerCase() === "active";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        isActive
          ? "bg-success/10 text-success"
          : "bg-muted text-muted-foreground",
      )}>
      <span
        className={cn(
          "size-1.5 rounded-full",
          isActive ? "bg-success" : "bg-muted-foreground",
        )}
        aria-hidden
      />
      {status || "Unknown"}
    </span>
  );
}

interface UserRoleTableProps {
  users: ManagedUser[];
  pagination?: ReactNode;
}

export function UserRoleTable({ users, pagination }: UserRoleTableProps) {

  return (
    <ResponsiveTable
      ariaLabel="Users and roles"
      minWidth="680px"
      items={users}
      rowKey={(user) => user.id}
      pagination={pagination}
      columns={[
        {
          header: "Email",
          primary: true,
          cell: (user) => (
            <span className="break-all text-muted-foreground">
              {user.email}
            </span>
          ),
        },
        {
          header: "Status",
          cell: (user) => <StatusPill status={user.status} />,
        },
        {
          header: "Roles",
          cell: (user) => (
            <span className="flex flex-wrap gap-1">
              {user.roles.map((role) => (
                <RoleBadge key={role} role={role} />
              ))}
            </span>
          ),
        },
      ]}
    />
  );
}
