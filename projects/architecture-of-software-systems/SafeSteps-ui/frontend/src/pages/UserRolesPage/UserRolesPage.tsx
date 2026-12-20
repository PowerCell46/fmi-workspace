import { createColumnHelper } from '@tanstack/react-table';
import { useEffect, useState, type ChangeEvent } from 'react';
import type { Role } from '../../api/roles';
import type { ManagedUser } from '../../api/users';
import DataTable from '../../components/shared/DataTable/DataTable';
import TextField from '../../components/TextField/TextField';
import { useAuth } from '../../contexts/AuthContext';
import RoleCell from './RoleCell/RoleCell';
import RoleFilter from './RoleFilter/RoleFilter';
import UserCell from './UserCell/UserCell';
import { useManagedUsers } from './useManagedUsers';
import './UserRolesPage.css';

const PAGE_SIZE = 10;

const FIRST_PAGE_INDEX = 0;

const columnHelper = createColumnHelper<ManagedUser>();

function UserRolesPage() {
    const { user: signedInUser } = useAuth();
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState<Role | null>(null);
    const [pageIndex, setPageIndex] = useState(FIRST_PAGE_INDEX);
    const {
        users,
        totalCount,
        hasLoaded,
        isFetching,
        hasLoadFailed,
        roleChangeNotice,
        changeRole,
    } = useManagedUsers({
        search,
        role: roleFilter,
        pageIndex,
        pageSize: PAGE_SIZE,
    });

    useEffect(() => {
        document.title = 'SafeSteps – User roles';
    }, []);

    function handleSearchChange(event: ChangeEvent<HTMLInputElement>) {
        setSearch(event.target.value);
        setPageIndex(FIRST_PAGE_INDEX);
    }

    function handleRoleFilterChange(role: Role | null) {
        setRoleFilter(role);
        setPageIndex(FIRST_PAGE_INDEX);
    }

    const columns = [
        columnHelper.display({
            id: 'username',
            header: 'Username',
            cell: ({ row }) => (
                <UserCell
                    user={row.original}
                    isOwnAccount={row.original.username === signedInUser?.username}
                />
            ),
        }),
        columnHelper.display({
            id: 'role',
            header: 'Role',
            cell: ({ row }) => (
                <RoleCell
                    user={row.original}
                    isOwnAccount={row.original.username === signedInUser?.username}
                    notice={roleChangeNotice}
                    onChange={changeRole}
                />
            ),
        }),
    ];

    return (
        <section className="user-roles-page">
            <h1 className="user-roles-page-title">User roles</h1>
            <p className="user-roles-page-lead">Find a user and change what they are allowed to do.</p>
            <div className="user-roles-page-card">
                <div className="user-roles-page-filters">
                    <TextField
                        id="user-roles-search"
                        name="search"
                        label="Search by username"
                        icon="user"
                        value={search}
                        autoComplete="off"
                        onChange={handleSearchChange}
                    />
                    <RoleFilter
                        activeRole={roleFilter}
                        onChange={handleRoleFilterChange}
                    />
                </div>
                {hasLoadFailed && <p className="user-roles-page-error" role="alert">The users could not be loaded.</p>}
                <DataTable
                    columns={columns}
                    data={users}
                    totalCount={totalCount}
                    pageIndex={pageIndex}
                    pageSize={PAGE_SIZE}
                    isLoading={!hasLoaded}
                    isFetching={isFetching}
                    emptyMessage="No users match these filters."
                    getRowId={(row) => row.id}
                    onPageChange={setPageIndex}
                />
            </div>
        </section>
    );
}

export default UserRolesPage;
