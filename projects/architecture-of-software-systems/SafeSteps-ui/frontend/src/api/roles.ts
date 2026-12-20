export const ROLES = ['CITIZEN', 'SUPPORT_OPERATOR', 'DATA_ANALYZER', 'ADMINISTRATOR'] as const;

export type Role = typeof ROLES[number];

export function findRole(value: string): Role | null {
    return ROLES.find((role) => role === value) ?? null;
}

export function isOperatorOrAdmin(role: Role): boolean {
    return role === 'SUPPORT_OPERATOR' || role === 'ADMINISTRATOR';
}
