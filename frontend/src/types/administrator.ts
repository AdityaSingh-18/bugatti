export type Administrator = {
    id: string;
    name: string;
    email: string;
    image: string | null;
    role: "admin";
    isActive: boolean;
    mustChangePassword: boolean;
    lastLoginAt: string | null;
    createdAt: string;
    updatedAt: string;
};

export type CreateAdministratorInput = {
    name: string;
    email: string;
};

export type AdministratorCredentials = {
    administrator: Administrator;
    temporaryPassword: string;
};

export type AdministratorActionResult = {
    administrator: Administrator;
    revokedSessions: number;
};

export type AdministratorPasswordResetResult =
    AdministratorCredentials & {
        revokedSessions: number;
    };

export type DeletedAdministrator = {
    id: string;
    name: string;
};

export type AdministratorFilter =
    | "all"
    | "active"
    | "suspended";

export type AdministratorAction =
    | "suspend"
    | "reactivate"
    | "reset-password"
    | "revoke-sessions"
    | "delete";

export type SelectedAdministratorAction = {
    administrator: Administrator;
    action: AdministratorAction;
};
