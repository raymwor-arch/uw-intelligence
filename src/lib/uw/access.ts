import type { Role } from "./types.ts";

export type Action =
  | "edit-facts"
  | "assess"
  | "chat"
  | "refer"
  | "scenario"
  | "feedback"
  | "review-note"
  | "library-draft"
  | "settings"
  | "delete-case"
  | "view-restricted"
  | "reset-demo";

const MATRIX: Record<Role, Action[]> = {
  underwriter: ["edit-facts", "assess", "chat", "refer", "scenario", "feedback", "delete-case", "reset-demo"],
  technical: ["edit-facts", "assess", "chat", "refer", "scenario", "feedback", "review-note", "delete-case", "view-restricted", "reset-demo"],
  knowledge: ["chat", "feedback", "library-draft"],
  admin: ["chat", "settings", "delete-case", "view-restricted", "reset-demo"],
  readonly: [],
};

export function can(role: Role, action: Action): boolean {
  return MATRIX[role].includes(action);
}

export const ROLE_LABEL: Record<Role, string> = {
  underwriter: "Underwriter",
  technical: "Technical UW reviewer",
  knowledge: "Knowledge administrator",
  admin: "System administrator",
  readonly: "Read-only stakeholder",
};
