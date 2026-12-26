import { useState } from "react";

import {
    AlertCircle,
    Plus,
    RefreshCw,
    Search,
    SearchX,
    ShieldCheck,
    UsersRound,
    X,
} from "lucide-react";

import { motion, useReducedMotion } from "framer-motion";

import { AdministratorTable } from "../../components/admin/administrators/AdministratorTable";
import { AdministratorForm } from "../../components/admin/administrators/AdministratorForm";
import { TemporaryPasswordDialog } from "../../components/admin/administrators/TemporaryPasswordDialog";
import { AdministratorActionDialog } from "../../components/admin/administrators/AdministratorActionDialog";

import {
    updateAdministratorStatus,
    resetAdministratorPassword,
    revokeAdministratorSessions,
    deleteAdministrator,
} from "../../services/administrators.service";

import { useAdministrators } from "../../hooks/useAdministrators";

import { notify } from "../../lib/toast";

import type {
    AdministratorCredentials,
    AdministratorFilter,
    SelectedAdministratorAction,
} from "../../types/administrator";

const filters: {
    value: AdministratorFilter;
    label: string;
}[] = [
    {
        value: "all",
        label: "All",
    },
    {
        value: "active",
        label: "Active",
    },
    {
        value: "suspended",
        label: "Suspended",
    },
];

export const Administrators = () => {
    const reduceMotion = useReducedMotion();

    const {
        administrators,
        filteredAdministrators,
        counts,

        search,
        setSearch,

        filter,
        setFilter,

        isLoading,
        error,
        refetch,

        addAdministrator,
        replaceAdministrator,
        removeAdministrator,
        resetFilters,
    } = useAdministrators();

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [credentials, setCredentials] = useState<AdministratorCredentials | null>(null);
    
    const [credentialMode, setCredentialMode] = useState<"created" | "reset">("created");
    const [selectedAction, setSelectedAction] = useState<SelectedAdministratorAction | null>(null);

    // Handle successful administrator creation
    const handleCreated = (
        result: AdministratorCredentials
    ) => {
        addAdministrator(result.administrator);

        resetFilters();

        setIsFormOpen(false);
        setCredentialMode("created");
        setCredentials(result);
    };

    // Execute administrator account actions
    const handleConfirmAction = async () => {
        if (!selectedAction)  return;

        const {
            administrator,
            action,
        } = selectedAction;

        switch (action) {
            case "suspend": {
                const result = await updateAdministratorStatus(
                    administrator.id,
                    false
                );

                replaceAdministrator(result.administrator);

                notify.success(
                    "Administrator suspended",
                    `${administrator.name} can no longer access the CMS.`
                );

                break;
            }

            case "reactivate": {
                const result = await updateAdministratorStatus(
                    administrator.id,
                    true
                );

                replaceAdministrator(result.administrator);

                notify.success(
                    "Administrator reactivated",
                    `${administrator.name} can sign in again.`
                );

                break;
            }

            case "reset-password": {
                const result = await resetAdministratorPassword(
                    administrator.id
                );

                replaceAdministrator(result.administrator);

                setCredentialMode("reset");

                setCredentials({
                    administrator: result.administrator,
                    temporaryPassword: result.temporaryPassword,
                });

                break;
            }

            case "revoke-sessions": {
                const result = await revokeAdministratorSessions(
                    administrator.id
                );

                replaceAdministrator(result.administrator);

                const count = result.revokedSessions;

                if (count === 0) {
                    notify.info(
                        "No sessions to revoke",
                        `${administrator.name} had no stored sessions.`
                    );
                } else {
                    notify.success(
                        "Sessions revoked",
                        `${count} ${count === 1 ? "session" : "sessions"} revoked successfully.`
                    );
                }

                break;
            }

            case "delete": {
                const result = await deleteAdministrator(
                    administrator.id
                );

                removeAdministrator(result.id);

                notify.success(
                    "Administrator deleted",
                    `${result.name} has been permanently removed.`
                );

                break;
            }
        }

        setSelectedAction(null);
    };

    return (
        <div className="@container px-4 py-5 sm:px-6 md:px-8">
            {/* Page header */}
            <div className="mb-7 flex flex-col gap-5 @[600px]:flex-row @[600px]:items-center @[600px]:justify-between">
                <div>
                    <h1 className="text-3xl font-semibold tracking-tight text-admin-text">
                        Administrators
                    </h1>

                    <p className="mt-2 text-sm text-admin-muted">
                        Manage administrator accounts and access to your CMS.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setIsFormOpen(true)}
                    disabled={isLoading || !!error}
                    className="inline-flex w-fit shrink-0 cursor-pointer items-center justify-center gap-2 
                        rounded-xl bg-admin-primary px-5 py-3 text-sm font-medium text-white shadow-sm 
                        transition-all duration-200 hover:bg-admin-primary-hover
                        motion-safe:active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <Plus size={18} strokeWidth={1.8} />
                    Add administrator
                </button>
            </div>

            {/* Administrator management */}
            <motion.section
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                    duration: 0.4,
                    ease: [0.22, 1, 0.36, 1],
                }}
                aria-label="Administrator management"
                aria-busy={isLoading}
                className="rounded-2xl border border-admin-border bg-admin-card shadow-admin-card"
            >
                {/* Toolbar */}
                <div className="flex flex-col gap-4 border-b border-admin-border p-5 @[760px]:flex-row 
                    @[760px]:items-center @[760px]:justify-between"
                >
                    {/* Filters */}
                    <div
                        role="group"
                        aria-label="Filter administrators"
                        className="flex max-w-full flex-wrap items-center gap-1"
                    >
                        {filters.map((item) => {
                            const isSelected = filter === item.value;

                            return (
                                <button
                                    key={item.value}
                                    type="button"
                                    onClick={() => setFilter(item.value)}
                                    aria-pressed={isSelected}
                                    className={`flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 
                                        text-[13px] font-medium transition-colors duration-200
                                        ${isSelected
                                            ? "bg-admin-primary-light text-admin-primary"
                                            : "text-admin-muted hover:bg-admin-bg hover:text-admin-text"
                                        }`}
                                >
                                    {item.label}

                                    <span
                                        className={`flex h-5 min-w-5 items-center justify-center rounded-md 
                                            px-1.5 text-[11px] font-semibold tabular-nums
                                            ${isSelected
                                                ? "bg-admin-card text-admin-primary"
                                                : "bg-admin-sidebar text-admin-muted"
                                            }`}
                                    >
                                        {isLoading || error
                                            ? "—"
                                            : counts[item.value]}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Search */}
                    <div className="relative w-full @[760px]:max-w-72">
                        <Search
                            size={17}
                            strokeWidth={1.7}
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-admin-muted"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search by name or email..."
                            aria-label="Search administrators"
                            className="h-10 w-full rounded-xl border border-admin-border
                                bg-admin-bg pl-10 pr-10 text-[13px] text-admin-text
                                outline-none transition-all duration-200 placeholder:text-admin-muted/70
                                focus:border-admin-primary focus:ring-3 focus:ring-admin-primary/10"
                        />

                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch("")}
                                aria-label="Clear search"
                                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-admin-muted
                                    transition-colors hover:text-admin-text"
                            >
                                <X size={15} />
                            </button>
                        )}
                    </div>
                </div>

                {/* Loading state */}
                {isLoading ? (
                    <div
                        role="status"
                        aria-label="Loading administrators"
                        className="divide-y divide-admin-border"
                    >
                        {Array.from({ length: 4 }, (_, index) => (
                            <div
                                key={index}
                                className="flex items-center gap-4 px-6 py-5 motion-safe:animate-pulse"
                            >
                                <div className="size-11 shrink-0 rounded-full bg-admin-sidebar" />

                                <div className="flex-1 space-y-2">
                                    <div className="h-3.5 w-32 rounded-md bg-admin-sidebar" />
                                    <div className="h-3 w-44 max-w-full rounded-md bg-admin-sidebar" />
                                </div>

                                <div className="hidden h-7 w-20 rounded-full bg-admin-sidebar sm:block" />
                            </div>
                        ))}
                    </div>
                ) : error ? (
                    /* Error state */
                    <div
                        role="alert"
                        className="flex flex-col items-center px-6 py-16 text-center"
                    >
                        <div className="mb-4 flex size-14 items-center justify-center
                            rounded-2xl bg-admin-rose text-admin-danger"
                        >
                            <AlertCircle size={25} strokeWidth={1.6} />
                        </div>

                        <h2 className="text-base font-semibold text-admin-text">
                            Unable to load administrators
                        </h2>

                        <p className="mt-2 max-w-sm text-sm text-admin-muted">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={refetch}
                            className="mt-5 flex cursor-pointer items-center gap-2 rounded-xl border 
                                border-admin-border px-4 py-2.5 text-sm font-medium text-admin-primary
                                transition-colors hover:bg-admin-primary-light"
                        >
                            <RefreshCw size={15} />
                            Try again
                        </button>
                    </div>
                ) : administrators.length === 0 ? (
                    /* Empty state */
                    <div className="flex flex-col items-center px-6 py-16 text-center">
                        <div className="mb-5 flex size-16 items-center justify-center
                            rounded-2xl bg-admin-primary-light text-admin-primary"
                        >
                            <UsersRound size={29} strokeWidth={1.5} />
                        </div>

                        <h2 className="text-lg font-semibold tracking-tight text-admin-text">
                            No administrators yet
                        </h2>

                        <p className="mt-2 max-w-sm text-sm leading-relaxed text-admin-muted">
                            Add your first administrator to help manage website content.
                        </p>

                        <button
                            type="button"
                            onClick={() => setIsFormOpen(true)}
                            className="mt-5 flex cursor-pointer items-center gap-2 rounded-xl 
                                bg-admin-primary-light px-5 py-2.5 text-sm font-medium text-admin-primary
                                transition-colors hover:bg-admin-primary hover:text-white"
                        >
                            <Plus size={17} />
                            Add administrator
                        </button>
                    </div>
                ) : filteredAdministrators.length === 0 ? (
                    /* No search results */
                    <div className="flex flex-col items-center px-6 py-16 text-center">
                        <div className="mb-4 flex size-14 items-center justify-center
                            rounded-2xl bg-admin-sidebar text-admin-muted"
                        >
                            <SearchX size={25} strokeWidth={1.6} />
                        </div>

                        <h2 className="text-base font-semibold text-admin-text">
                            No matching administrators
                        </h2>

                        <p className="mt-2 text-sm text-admin-muted">
                            Try another name, email address or account status.
                        </p>

                        <button
                            type="button"
                            onClick={resetFilters}
                            className="mt-4 cursor-pointer text-sm font-medium text-admin-primary hover:underline"
                        >
                            Clear filters
                        </button>
                    </div>
                ) : (
                    /* Administrator listing */
                    <AdministratorTable
                        administrators={filteredAdministrators}
                        onAction={setSelectedAction}
                    />
                )}

                {/* Footer */}
                {!isLoading && !error && administrators.length > 0 && (
                    <div className="flex flex-wrap items-center justify-between
                        gap-3 border-t border-admin-border px-6 py-4"
                    >
                        <p className="text-xs text-admin-muted">
                            Showing {filteredAdministrators.length} of{" "}
                            {administrators.length} administrators
                        </p>

                        <div className="flex items-center gap-1.5 text-xs text-admin-muted">
                            <ShieldCheck size={15} strokeWidth={1.7} />
                            Super Admin access only
                        </div>
                    </div>
                )}
            </motion.section>

            {/* Create administrator */}
            {isFormOpen && (
                <AdministratorForm
                    onClose={() => setIsFormOpen(false)}
                    onCreated={handleCreated}
                />
            )}

            {/* Administrator action confirmation */}
            {selectedAction && (
                <AdministratorActionDialog
                    selection={selectedAction}
                    onClose={() => setSelectedAction(null)}
                    onConfirm={handleConfirmAction}
                />
            )}

            {/* One-time credentials */}
            {credentials && (
                <TemporaryPasswordDialog
                    credentials={credentials}
                    mode={credentialMode}
                    onClose={() => setCredentials(null)}
                />
            )}
        </div>
    );
};
