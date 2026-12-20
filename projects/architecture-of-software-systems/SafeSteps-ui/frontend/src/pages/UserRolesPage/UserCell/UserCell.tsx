import type { ManagedUser } from '../../../api/users';
import './UserCell.css';

interface UserCellProps {
    user: ManagedUser;
    isOwnAccount: boolean;
}

function UserCell({ user, isOwnAccount }: UserCellProps) {
    return (
        <div className="user-cell">
            <span className="user-cell-avatar" data-role={user.role} aria-hidden="true">
                {user.username.charAt(0)}
            </span>
            <span className="user-cell-name">{user.username}</span>
            {isOwnAccount && <span className="user-cell-you">You</span>}
        </div>
    );
}

export default UserCell;
