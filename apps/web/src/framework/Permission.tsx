import * as React from "react";
import { useWorkspaceStore } from "../stores/workspaceStore";

interface PermissionProps {
  permission: string | string[]; // Can require one specific, or any of a list
  children: React.ReactNode;
  fallback?: React.ReactNode; // Optional component to render if denied
}

export function Permission({ permission, children, fallback = null }: PermissionProps) {
  const activePermissions = useWorkspaceStore((state) => state.permissions);

  // If permission is an array, we check if user has AT LEAST ONE of them
  const isAllowed = Array.isArray(permission)
    ? permission.some((p) => activePermissions.includes(p))
    : activePermissions.includes(permission);

  if (isAllowed) {
    return <>{children}</>;
  }

  return <>{fallback}</>;
}

// Hook alternative for imperative logic (e.g., hiding a column in a table)
export function usePermission(permission: string) {
  const activePermissions = useWorkspaceStore((state) => state.permissions);
  return activePermissions.includes(permission);
}
