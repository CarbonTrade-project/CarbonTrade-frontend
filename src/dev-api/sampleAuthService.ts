import type { AuthService } from '../model/authInterface';
import type { AuthUser, LoginInput, RegisterInput } from '../model/authTypes';
import {
  defaultEmployeeMembershipStore,
  type EmployeeMembershipStore,
} from '../model/membershipStore';
import type { EmployeeRecord } from '../model/types';

interface StoredAccount extends AuthUser {
  readonly password: string;
}

export interface SampleAuthServiceOptions {
  readonly initialUser?: AuthUser | null;
  readonly membershipStore?: EmployeeMembershipStore;
  readonly persistSession?: boolean;
  readonly storageKey?: string;
}

const DEFAULT_STORAGE_KEY = 'carbontrade.sample.auth.user';

const SEED_ACCOUNTS: readonly StoredAccount[] = [
  {
    id: 'USR-OWNER-1',
    username: 'owner1',
    displayName: '林美華（廠區負責人）',
    password: 'demo123',
    role: 'owner',
    ownedFactoryIds: ['F-101'],
    assignedFactoryIds: [],
  },
  {
    id: 'USR-OWNER-2',
    username: 'owner2',
    displayName: '王志豪（廠區負責人）',
    password: 'demo123',
    role: 'owner',
    ownedFactoryIds: ['F-102'],
    assignedFactoryIds: [],
  },
  {
    id: 'USR-EMP-1',
    username: 'emp1',
    displayName: '高明哲',
    password: 'demo123',
    role: 'employee',
    ownedFactoryIds: [],
    assignedFactoryIds: ['F-101'],
    jobTitle: '排放監測技術員',
    telephone: '02-2718-4520',
  },
  {
    id: 'USR-EMP-2',
    username: 'emp2',
    displayName: '許雅婷',
    password: 'demo123',
    role: 'employee',
    ownedFactoryIds: [],
    assignedFactoryIds: [],
    jobTitle: '感測器校正專員',
    telephone: '04-2359-7290',
  },
];

function mergeFactoryIds(
  employeeId: string,
  baseIds: readonly string[],
  membershipStore: EmployeeMembershipStore,
): readonly string[] {
  const merged = new Set<string>(
    baseIds.filter(
      (factoryId) => !membershipStore.isEmployeeRemoved(factoryId, employeeId),
    ),
  );
  for (const id of membershipStore.getFactoryIdsByEmployee(employeeId)) {
    merged.add(id);
  }
  return [...merged];
}

function toPublicUser(
  account: StoredAccount,
  membershipStore: EmployeeMembershipStore,
): AuthUser {
  return {
    id: account.id,
    username: account.username,
    displayName: account.displayName,
    role: account.role,
    ownedFactoryIds: [...account.ownedFactoryIds],
    assignedFactoryIds: mergeFactoryIds(
      account.id,
      account.assignedFactoryIds,
      membershipStore,
    ),
    jobTitle: account.jobTitle,
    telephone: account.telephone,
  };
}

function readStoredUsername(storageKey: string): string | null {
  try {
    return window.sessionStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

function writeStoredUsername(storageKey: string, username: string | null): void {
  try {
    if (username === null) {
      window.sessionStorage.removeItem(storageKey);
    } else {
      window.sessionStorage.setItem(storageKey, username);
    }
  } catch {
    // Ignore storage failures in restricted environments.
  }
}

export function createSampleAuthService(
  options: SampleAuthServiceOptions = {},
): AuthService {
  const {
    initialUser = null,
    membershipStore = defaultEmployeeMembershipStore,
    persistSession = false,
    storageKey = DEFAULT_STORAGE_KEY,
  } = options;

  const accounts: StoredAccount[] = SEED_ACCOUNTS.map((item) => ({ ...item }));
  let nextAccountSeq = accounts.length + 1;

  let currentUser: AuthUser | null = initialUser;
  if (currentUser === null && persistSession) {
    const savedUsername = readStoredUsername(storageKey);
    if (savedUsername) {
      const matched = accounts.find(
        (account) => account.username.toLowerCase() === savedUsername.toLowerCase(),
      );
      if (matched) {
        currentUser = toPublicUser(matched, membershipStore);
      }
    }
  }

  function setSessionUser(user: AuthUser | null): void {
    currentUser = user;
    if (persistSession) {
      writeStoredUsername(storageKey, user ? user.username : null);
    }
  }

  return {
    async getCurrentUser(): Promise<AuthUser | null> {
      if (!currentUser) {
        return null;
      }
      return {
        ...currentUser,
        assignedFactoryIds: mergeFactoryIds(
          currentUser.id,
          currentUser.assignedFactoryIds,
          membershipStore,
        ),
      };
    },

    async login(input: LoginInput): Promise<AuthUser> {
      const username = input.username.trim();
      const password = input.password;

      if (username.length === 0 || password.length === 0) {
        throw new Error('請輸入帳號與密碼。');
      }

      const matched = accounts.find(
        (account) => account.username.toLowerCase() === username.toLowerCase(),
      );

      if (!matched || matched.password !== password) {
        throw new Error('帳號或密碼錯誤。');
      }

      const user = toPublicUser(matched, membershipStore);
      setSessionUser(user);
      return user;
    },

    async register(input: RegisterInput): Promise<AuthUser> {
      const username = input.username.trim();
      const displayName = input.displayName.trim();
      const password = input.password;

      if (username.length < 3) {
        throw new Error('帳號至少需要 3 個字元。');
      }
      if (displayName.length === 0) {
        throw new Error('請輸入顯示名稱。');
      }
      if (password.length < 6) {
        throw new Error('密碼至少需要 6 個字元。');
      }

      const duplicate = accounts.some(
        (account) => account.username.toLowerCase() === username.toLowerCase(),
      );
      if (duplicate) {
        throw new Error(`帳號「${username}」已有人使用。`);
      }

      if (input.role === 'owner') {
        const ownedFactoryId = input.ownedFactoryId?.trim() ?? '';
        if (ownedFactoryId.length === 0) {
          throw new Error('請為廠區負責人帳戶選擇所屬工廠。');
        }

        const created: StoredAccount = {
          id: `USR-OWNER-${nextAccountSeq++}`,
          username,
          displayName,
          password,
          role: 'owner',
          ownedFactoryIds: [ownedFactoryId],
          assignedFactoryIds: [],
        };
        accounts.push(created);
        const user = toPublicUser(created, membershipStore);
        setSessionUser(user);
        return user;
      }

      const jobTitle = input.jobTitle?.trim() ?? '';
      const telephone = input.telephone?.trim() ?? '';
      if (jobTitle.length === 0) {
        throw new Error('員工帳戶必須填寫職稱。');
      }
      if (telephone.length === 0) {
        throw new Error('員工帳戶必須填寫電話。');
      }

      const created: StoredAccount = {
        id: `USR-EMP-${nextAccountSeq++}`,
        username,
        displayName,
        password,
        role: 'employee',
        ownedFactoryIds: [],
        assignedFactoryIds: [],
        jobTitle,
        telephone,
      };
      accounts.push(created);
      const user = toPublicUser(created, membershipStore);
      setSessionUser(user);
      return user;
    },

    async logout(): Promise<void> {
      setSessionUser(null);
    },

    async searchAvailableEmployeeForFactory(
      _factoryId: string,
      query: string,
    ): Promise<AuthUser | null> {
      const normalizedQuery = query.trim().toLocaleLowerCase();
      if (!normalizedQuery) {
        return null;
      }

      const availableAccounts = accounts.filter((account) => {
        if (account.role !== 'employee') {
          return false;
        }
        return mergeFactoryIds(
          account.id,
          account.assignedFactoryIds,
          membershipStore,
        ).length === 0;
      });

      const match =
        availableAccounts.find(
          (account) =>
            account.id.toLocaleLowerCase() === normalizedQuery ||
            account.username.toLocaleLowerCase() === normalizedQuery,
        ) ??
        availableAccounts.find((account) =>
          [account.id, account.username, account.displayName].some((value) =>
            value.toLocaleLowerCase().includes(normalizedQuery),
          ),
        );

      return match ? toPublicUser(match, membershipStore) : null;
    },

    async addEmployeeToFactory(
      factoryId: string,
      employeeUserId: string,
      isCompanyEmployee = true,
    ): Promise<EmployeeRecord> {
      if (!currentUser) {
        throw new Error('請先登入，才能管理工廠員工。');
      }
      if (
        currentUser.role !== 'owner' ||
        !currentUser.ownedFactoryIds.includes(factoryId)
      ) {
        throw new Error(
          '只有此工廠的負責人可以加入員工。',
        );
      }

      const targetAccount = accounts.find(
        (account) =>
          account.id === employeeUserId && account.role === 'employee',
      );
      if (!targetAccount) {
        throw new Error('找不到所選的員工帳戶。');
      }

      const assigned = mergeFactoryIds(
        targetAccount.id,
        targetAccount.assignedFactoryIds,
        membershipStore,
      );
      if (assigned.includes(factoryId)) {
        throw new Error(
          `${targetAccount.displayName} 已隸屬此工廠。`,
        );
      }

      const record: EmployeeRecord = {
        id: targetAccount.id,
        factoryId,
        name: targetAccount.displayName,
        jobTitle: targetAccount.jobTitle ?? 'Factory Employee',
        telephone: targetAccount.telephone ?? '—',
        isCompanyEmployee,
      };
      membershipStore.addEmployee(record);
      return record;
    },
  };
}

export const defaultSampleAuthService: AuthService = createSampleAuthService({
  persistSession: true,
});
