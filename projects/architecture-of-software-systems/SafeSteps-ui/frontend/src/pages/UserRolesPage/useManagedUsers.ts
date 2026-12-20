import { useEffect, useState } from 'react';
import type { Role } from '../../api/roles';
import { changeUserRole, fetchUsers, type ManagedUser, type UsersQuery } from '../../api/users';

const SAVE_FAILED_MESSAGE = 'Could not save. Try again.';

const SAVED_MESSAGE = 'Saved';

export interface RoleChangeNotice {
    userId: string;
    message: string;
    isError: boolean;
}

interface ManagedUsersState {
    users: ManagedUser[];
    totalCount: number;
    hasLoaded: boolean;
    isFetching: boolean;
    hasLoadFailed: boolean;
    roleChangeNotice: RoleChangeNotice | null;
    changeRole: (user: ManagedUser, role: Role) => void;
}

export function useManagedUsers(query: UsersQuery): ManagedUsersState {
    const [users, setUsers] = useState<ManagedUser[]>([]);
    const [totalCount, setTotalCount] = useState(0);
    const [hasLoaded, setHasLoaded] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    const [hasLoadFailed, setHasLoadFailed] = useState(false);
    const [roleChangeNotice, setRoleChangeNotice] = useState<RoleChangeNotice | null>(null);
    const { search, role, pageIndex, pageSize } = query;

    useEffect(() => {
        let isCancelled = false;

        setIsFetching(true);

        fetchUsers({
            search,
            role,
            pageIndex,
            pageSize,
        })
            .then((usersPage) => {
                if (isCancelled) {
                    return;
                }

                setUsers(usersPage.users);
                setTotalCount(usersPage.totalCount);
                setHasLoaded(true);
                setHasLoadFailed(false);
            })
            .catch(() => {
                if (isCancelled) {
                    return;
                }

                setHasLoadFailed(true);
            })
            .finally(() => {
                if (isCancelled) {
                    return;
                }

                setIsFetching(false);
            });

        return () => {
            isCancelled = true;
        };
    }, [search, role, pageIndex, pageSize]);

    function changeRole(user: ManagedUser, newRole: Role) {
        changeUserRole(user.id, newRole)
            .then((changedUser) => {
                setUsers((currentUsers) => currentUsers.map((currentUser) => (
                    currentUser.id === changedUser.id ? changedUser : currentUser
                )));
                setRoleChangeNotice({
                    userId: user.id,
                    message: SAVED_MESSAGE,
                    isError: false,
                });
            })
            .catch(() => {
                setRoleChangeNotice({
                    userId: user.id,
                    message: SAVE_FAILED_MESSAGE,
                    isError: true,
                });
            });
    }

    return {
        users,
        totalCount,
        hasLoaded,
        isFetching,
        hasLoadFailed,
        roleChangeNotice,
        changeRole,
    };
}
