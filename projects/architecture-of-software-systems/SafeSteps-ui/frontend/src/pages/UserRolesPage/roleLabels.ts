import type { Role } from '../../api/roles';

export const ROLE_LABELS: Record<Role, string> = {
    CITIZEN: 'Citizen',
    SUPPORT_OPERATOR: 'Support operator',
    DATA_ANALYZER: 'Data analyzer',
    ADMINISTRATOR: 'Administrator',
};

export const ROLE_SHORT_LABELS: Record<Role, string> = {
    CITIZEN: 'Citizen',
    SUPPORT_OPERATOR: 'Operator',
    DATA_ANALYZER: 'Analyst',
    ADMINISTRATOR: 'Admin',
};
