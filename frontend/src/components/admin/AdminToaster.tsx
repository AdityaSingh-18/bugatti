import { Toaster } from "sonner";

import {
    CircleCheck,
    CircleAlert,
    Info,
    TriangleAlert,
    LoaderCircle,
} from "lucide-react";

export const AdminToaster = () => {
    return (
        <Toaster
            theme="light"
            position="bottom-right"
            duration={3500}
            visibleToasts={3}
            gap={12}
            offset={24}
            mobileOffset={16}
            closeButton
            expand={false}
            toastOptions={{
                style: {
                    background: "var(--color-admin-card)",
                    color: "var(--color-admin-text)",
                    border: "1px solid var(--color-admin-border)",
                    borderRadius: "16px",
                    boxShadow:
                        "0 4px 12px rgba(35, 47, 50, 0.04), 0 16px 40px rgba(35, 47, 50, 0.10)",
                    padding: "16px 18px",
                    gap: "14px",
                    fontFamily: "inherit",
                },
                classNames: {
                    toast: "group font-sans",
                    title: "text-sm! font-semibold! tracking-tight! text-admin-text!",
                    description: "mt-1! text-[13px]! leading-5! text-admin-muted!",
                    content: "min-w-0",
                    closeButton: "bg-admin-card! border-admin-border! text-admin-muted! hover:text-admin-text! hover:bg-admin-sidebar! transition-colors! duration-200!",
                },
            }}
            icons={{
                success: (
                    <CircleCheck
                        size={20}
                        strokeWidth={1.8}
                        className="text-admin-success"
                    />
                ),

                error: (
                    <CircleAlert
                        size={20}
                        strokeWidth={1.8}
                        className="text-admin-danger"
                    />
                ),

                info: (
                    <Info
                        size={20}
                        strokeWidth={1.8}
                        className="text-admin-primary"
                    />
                ),

                warning: (
                    <TriangleAlert
                        size={20}
                        strokeWidth={1.8}
                        className="text-admin-warning"
                    />
                ),

                loading: (
                    <LoaderCircle
                        size={20}
                        strokeWidth={1.8}
                        className="text-admin-primary motion-safe:animate-spin"
                    />
                ),
            }}
        />
    );
};
