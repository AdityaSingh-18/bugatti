export type UserRole =
    | "super_admin"
    | "admin"
    | "demo";

export type AuthUser = {
    id: string;
    name: string;
    email: string;
    image: string | null;
    role: UserRole;
    isActive: boolean;
    mustChangePassword: boolean;
};

export type AuthSession = {
    id: string;
    expiresAt: string;
};

export type AuthSessionResponse = {
    user: AuthUser;
    session: AuthSession;
};

export type SignInInput = {
    email: string;
    password: string;
    rememberMe: boolean;
};

export type AuthContextValue = {
    user: AuthUser | null;
    session: AuthSession | null;

    isLoading: boolean;
    isSigningIn: boolean;
    isSigningOut: boolean;

    isAuthenticated: boolean;
    isSuperAdmin: boolean;
    isAdmin: boolean;
    isDemo: boolean;

    canManageContent: boolean;
    canManageAdmins: boolean;
    canChangePassword: boolean;

    mustChangePassword: boolean;

    error: string | null;

    signIn: (input: SignInInput) => Promise<void>;
    signOut: () => Promise<void>;
    refreshSession: () => Promise<void>;
    updateProfileName: (userId: string, name: string) => void;
};
