import { ROLES, type Role } from '../../../api/roles';
import { ROLE_LABELS } from '../roleLabels';
import './RoleFilter.css';

interface RoleFilterProps {
    activeRole: Role | null;
    onChange: (role: Role | null) => void;
}

function RoleFilter({ activeRole, onChange }: RoleFilterProps) {
    return (
        <div className="role-filter" role="group" aria-label="Filter by role">
            <button
                type="button"
                className="role-filter-chip"
                aria-pressed={activeRole === null}
                onClick={() => onChange(null)}
            >
                All
            </button>
            {ROLES.map((role) => (
                <button
                    key={role}
                    type="button"
                    className="role-filter-chip"
                    data-role={role}
                    aria-pressed={role === activeRole}
                    onClick={() => onChange(role)}
                >
                    <span className="role-filter-dot" aria-hidden="true" />
                    {ROLE_LABELS[role]}
                </button>
            ))}
        </div>
    );
}

export default RoleFilter;
