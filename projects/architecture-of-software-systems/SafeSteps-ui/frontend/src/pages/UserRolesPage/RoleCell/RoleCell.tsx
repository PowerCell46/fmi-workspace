import { ROLES, type Role } from '../../../api/roles';
import type { ManagedUser } from '../../../api/users';
import Icon from '../../../components/Icon/Icon';
import { ROLE_LABELS, ROLE_SHORT_LABELS } from '../roleLabels';
import type { RoleChangeNotice } from '../useManagedUsers';
import './RoleCell.css';

interface RoleCellProps {
    user: ManagedUser;
    isOwnAccount: boolean;
    notice: RoleChangeNotice | null;
    onChange: (user: ManagedUser, role: Role) => void;
}

function RoleCell({ user, isOwnAccount, notice, onChange }: RoleCellProps) {
    const ownNotice = notice?.userId === user.id ? notice : null;

    return (
        <div className="role-cell">
            <div
                className="role-cell-options"
                role="group"
                aria-label={`Role of ${user.username}`}
                title={isOwnAccount ? 'You cannot change your own role.' : undefined}
            >
                {ROLES.map((role) => (
                    <button
                        key={role}
                        type="button"
                        className="role-cell-option"
                        data-role={role}
                        aria-pressed={role === user.role}
                        aria-label={ROLE_LABELS[role]}
                        disabled={isOwnAccount}
                        onClick={() => onChange(user, role)}
                    >
                        {ROLE_SHORT_LABELS[role]}
                    </button>
                ))}
            </div>
            <span
                className="role-cell-notice"
                data-is-error={ownNotice?.isError}
                role="status"
            >
                {ownNotice && !ownNotice.isError && <Icon name="check" className="role-cell-notice-icon" />}
                {ownNotice?.message}
            </span>
        </div>
    );
}

export default RoleCell;
