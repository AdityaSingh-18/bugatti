export type UpdateProfileInput = {
    name: string;
};

export type UpdatedProfile = {
    id: string;
    name: string;
    email: string;
    image: string | null;
    role: "super_admin" | "admin";
    updatedAt: string;
};

export type ChangePasswordInput = {
    currentPassword: string;
    newPassword: string;
};

export type ChangePasswordResult = {
    passwordChanged: true;
    requiresSignIn: true;
};
