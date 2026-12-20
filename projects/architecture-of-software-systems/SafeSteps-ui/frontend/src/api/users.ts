import type { Role } from './roles';

export interface ManagedUser {
    id: string;
    username: string;
    role: Role;
}

export interface UsersQuery {
    search: string;
    role: Role | null;
    pageIndex: number;
    pageSize: number;
}

export interface UsersPage {
    users: ManagedUser[];
    totalCount: number;
}

const MOCK_LATENCY_MS = 300;

const MOCK_USERNAMES = [
    'maria.ivanova', 'georgi.petrov', 'elena.dimitrova', 'nikolay.stoyanov', 'ivana.koleva',
    'stefan.angelov', 'desislava.todorova', 'kristian.marinov', 'viktoria.georgieva', 'boris.hristov',
    'radostina.popova', 'dimitar.iliev', 'teodora.vasileva', 'plamen.kostov', 'silvia.nikolova',
    'martin.atanasov', 'gergana.yordanova', 'aleksandar.minchev', 'yana.borisova', 'petar.stanev',
    'lilia.kirilova', 'hristo.donev', 'nadezhda.pavlova', 'vasil.zhelev', 'tsvetelina.mihaylova',
    'ognyan.kolev', 'albena.slavova', 'rumen.dimov', 'iskra.genova', 'lyubomir.bonev',
    'mila.petkova', 'anton.rusev', 'katerina.ganeva', 'zlatko.vutov', 'denitsa.ruseva',
];

const MOCK_STAFF_ROLES: Record<number, Role> = {
    0: 'ADMINISTRATOR',
    3: 'SUPPORT_OPERATOR',
    7: 'SUPPORT_OPERATOR',
    11: 'DATA_ANALYZER',
    16: 'SUPPORT_OPERATOR',
    22: 'DATA_ANALYZER',
    28: 'ADMINISTRATOR',
};

// Kept at module level so a change survives leaving and re-opening the page.
let storedUsers: ManagedUser[] = MOCK_USERNAMES.map((username, index) => ({
    id: `user-${index + 1}`,
    username,
    role: MOCK_STAFF_ROLES[index] ?? 'CITIZEN',
}));

function respondAfterLatency<T>(response: () => T): Promise<T> {
    return new Promise((resolve) => {
        setTimeout(() => resolve(response()), MOCK_LATENCY_MS);
    });
}

// Returns mock data until the server has a paged GET endpoint for users.
export function fetchUsers(query: UsersQuery): Promise<UsersPage> {
    return respondAfterLatency(() => {
        const normalizedSearch = query.search.trim().toLowerCase();
        const matchingUsers = storedUsers.filter((user) => (
            user.username.toLowerCase().includes(normalizedSearch)
            && (query.role === null || user.role === query.role)
        ));
        const firstIndex = query.pageIndex * query.pageSize;

        return {
            users: matchingUsers.slice(firstIndex, firstIndex + query.pageSize),
            totalCount: matchingUsers.length,
        };
    });
}

// Returns mock data until the server has the PATCH endpoint for a user's role.
export function changeUserRole(userId: string, role: Role): Promise<ManagedUser> {
    return respondAfterLatency(() => {
        const storedUser = storedUsers.find((user) => user.id === userId);

        if (!storedUser) {
            throw new Error(`User ${userId} does not exist.`);
        }

        const changedUser: ManagedUser = {
            ...storedUser,
            role,
        };

        storedUsers = storedUsers.map((user) => (user.id === userId ? changedUser : user));

        return changedUser;
    });
}
