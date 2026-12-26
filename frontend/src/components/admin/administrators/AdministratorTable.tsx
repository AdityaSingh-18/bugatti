import {
    Clock3,
    KeyRound,
} from "lucide-react";

import { AdministratorActionsMenu } from "./AdministratorActionsMenu";

import type {
    Administrator,
    SelectedAdministratorAction,
} from "../../../types/administrator";

type Props = {
    administrators: Administrator[];
    onAction: (selection: SelectedAdministratorAction) => void;
};

// Generate administrator initials
const getInitials = (name: string) => {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => Array.from(part)[0] ?? "")
        .join("")
        .toUpperCase();
};

// Format account dates
const formatDate = (value: string) => {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const avatarColors = [
    "bg-admin-primary-light text-admin-primary",
    "bg-admin-lavender text-[#70618F]",
    "bg-admin-peach text-[#92633D]",
    "bg-admin-rose text-[#A15F58]",
];

const getAvatarColor = (id: string) => {
    const index = Number.parseInt(id.slice(0, 2), 16);

    return avatarColors[index % avatarColors.length]
        ?? avatarColors[0];
};

export const AdministratorTable = ({
    administrators,
    onAction,
}: Props) => {
    return (
        <div className="@container">
            {/* Desktop headings */}
            <div className="hidden grid-cols-[minmax(0,2fr)_1fr_1fr_1fr_40px] items-center gap-4 border-b 
                border-admin-border bg-admin-sidebar/60 px-6 py-3.5 text-xs font-medium text-admin-muted @[820px]:grid"
            >
                <span>Administrator</span>
                <span>Status</span>
                <span>Last login</span>
                <span>Created</span>
                <span className="sr-only">Actions</span>
            </div>

            {/* Administrator rows */}
            <ul className="divide-y divide-admin-border">
                {administrators.map((administrator) => (
                    <li
                        key={administrator.id}
                        className="grid grid-cols-2 items-center gap-4 px-5 py-5 transition-colors duration-200 
                            hover:bg-admin-bg/60 @[820px]:grid-cols-[minmax(0,2fr)_1fr_1fr_1fr_40px] @[820px]:px-6"
                    >
                        {/* Profile */}
                        <div className="col-span-2 flex min-w-0 items-center gap-3.5 pr-11 @[820px]:col-span-1 
                            @[820px]:pr-0 @[820px]:col-start-1 @[820px]:row-start-1 col-start-1 row-start-1"
                        >
                            <div
                                aria-hidden="true"
                                className={`flex size-11 shrink-0 items-center justify-center rounded-full 
                                    text-sm font-semibold ${getAvatarColor(administrator.id)}`}
                            >
                                {getInitials(administrator.name)}
                            </div>

                            <div className="min-w-0">
                                <p
                                    title={administrator.name}
                                    className="truncate text-sm font-semibold text-admin-text"
                                >
                                    {administrator.name}
                                </p>

                                <p
                                    title={administrator.email}
                                    className="mt-1 truncate text-[13px] text-admin-muted"
                                >
                                    {administrator.email}
                                </p>

                                {administrator.mustChangePassword && (
                                    <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[#92633D]">
                                        <KeyRound
                                            size={12}
                                            strokeWidth={1.8}
                                            className="shrink-0"
                                        />
                                        Password change required
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Account status */}
                        <div className="col-span-2 @[820px]:col-span-1">
                            <span
                                className={`inline-flex items-center gap-1.5 rounded-full
                                    px-3 py-1.5 text-xs font-medium
                                    ${administrator.isActive
                                        ? "bg-[#E5EFE7] text-[#476F52]"
                                        : "bg-admin-rose text-[#A15F58]"
                                    }`}
                            >
                                <span className="size-1.5 rounded-full bg-current" />

                                {administrator.isActive
                                    ? "Active"
                                    : "Suspended"}
                            </span>
                        </div>

                        {/* Last login */}
                        <div>
                            <p className="mb-1 text-xs text-admin-muted @[820px]:hidden">
                                Last login
                            </p>

                            {administrator.lastLoginAt ? (
                                <time
                                    dateTime={administrator.lastLoginAt}
                                    title={new Date(
                                        administrator.lastLoginAt
                                    ).toLocaleString()}
                                    className="text-[13px] text-admin-text"
                                >
                                    {formatDate(administrator.lastLoginAt)}
                                </time>
                            ) : (
                                <span className="inline-flex items-center gap-1.5 text-[13px] text-admin-muted">
                                    <Clock3 size={14} strokeWidth={1.7} />
                                    Never
                                </span>
                            )}
                        </div>

                        {/* Creation date */}
                        <div>
                            <p className="mb-1 text-xs text-admin-muted @[820px]:hidden">
                                Created
                            </p>

                            <time
                                dateTime={administrator.createdAt}
                                className="text-[13px] text-admin-muted"
                            >
                                {formatDate(administrator.createdAt)}
                            </time>
                        </div>

                        {/* Account actions */}
                        <div className="col-start-2 row-start-1 justify-self-end self-start @[820px]:col-start-5 
                            @[820px]:self-center"
                        >
                            <AdministratorActionsMenu
                                administrator={administrator}
                                onAction={onAction}
                            />
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
};
