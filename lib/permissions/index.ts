import { Role } from "@prisma/client";
import { ForbiddenError } from "@/lib/errors";

/**
 * RBAC. Single source of truth for "which role can do what".
 * See ARCHITECTURE.md §5.
 */

/** Ordered from least to most privileged. */
export const ROLE_HIERARCHY: Role[] = [
  Role.VIEWER,
  Role.EDITOR,
  Role.ADMIN,
  Role.OWNER,
];

const ROLE_RANK: Record<Role, number> = {
  [Role.VIEWER]: 0,
  [Role.EDITOR]: 1,
  [Role.ADMIN]: 2,
  [Role.OWNER]: 3,
};

export type PermissionAction =
  | "org:read"
  | "org:update"
  | "org:delete"
  | "member:read"
  | "member:invite"
  | "member:update"
  | "member:remove"
  | "wall:read"
  | "wall:create"
  | "wall:update"
  | "wall:delete"
  | "wall:publish"
  | "post:read"
  | "post:update"
  | "post:moderate"
  | "post:delete"
  | "source:read"
  | "source:manage"
  | "event:manage"
  | "billing:read"
  | "billing:manage"
  | "analytics:read"
  | "settings:read"
  | "settings:manage";

/** Minimum role required for each action. */
export const PERMISSION_MATRIX: Record<PermissionAction, Role> = {
  "org:read": Role.VIEWER,
  "org:update": Role.ADMIN,
  "org:delete": Role.OWNER,
  "member:read": Role.VIEWER,
  "member:invite": Role.ADMIN,
  "member:update": Role.ADMIN,
  "member:remove": Role.ADMIN,
  "wall:read": Role.VIEWER,
  "wall:create": Role.EDITOR,
  "wall:update": Role.EDITOR,
  "wall:delete": Role.ADMIN,
  "wall:publish": Role.EDITOR,
  "post:read": Role.VIEWER,
  "post:update": Role.EDITOR,
  "post:moderate": Role.EDITOR,
  "post:delete": Role.ADMIN,
  "source:read": Role.VIEWER,
  "source:manage": Role.ADMIN,
  "event:manage": Role.EDITOR,
  "billing:read": Role.ADMIN,
  "billing:manage": Role.OWNER,
  "analytics:read": Role.VIEWER,
  "settings:read": Role.VIEWER,
  "settings:manage": Role.ADMIN,
};

export function hasRole(role: Role, minRole: Role): boolean {
  return ROLE_RANK[role] >= ROLE_RANK[minRole];
}

export function can(role: Role, action: PermissionAction): boolean {
  return hasRole(role, PERMISSION_MATRIX[action]);
}

/**
 * Assert that `role` may perform `action`, throwing ForbiddenError otherwise.
 * Call this server-side; never rely on UI checks for authorization.
 */
export function assertCan(role: Role, action: PermissionAction): void {
  if (!can(role, action)) {
    throw new ForbiddenError(`Role ${role} cannot perform ${action}`);
  }
}
