import type { ReactNode } from "react";

import { useAuth } from "../../../hooks/useAuth";

type Props = {
    children: ReactNode;
    className?: string;
};

export const DemoNotice = ({
    children,
    className = "",
}: Props) => {
    const { isDemo } = useAuth();

    if (!isDemo)  return null;

    return (
        <div
            role="note"
            className={`rounded-xl bg-admin-peach/60 px-4 py-3 ${className}`}
        >
            <p className="text-xs leading-relaxed text-[#80532F]">
                <span className="font-semibold">
                    Demo mode.
                </span>{" "}
                {children}
            </p>
        </div>
    );
};
