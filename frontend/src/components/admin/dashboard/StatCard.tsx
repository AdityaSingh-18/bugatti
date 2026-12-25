import { Link } from "react-router-dom";
import { ArrowUpRight, type LucideIcon } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

type Props = {
    title: string;
    value: number | string;
    icon: LucideIcon;
    path: string;
    iconBg: string;
    iconColor: string;
    index: number;
};

export const StatCard = ({
    title,
    value,
    icon: Icon,
    path,
    iconBg,
    iconColor,
    index,
}: Props) => {
    const reduceMotion = useReducedMotion();

    return (
        <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
                duration: 0.35,
                delay: reduceMotion ? 0 : index * 0.06,
                ease: [0.22, 1, 0.36, 1],
            }}
        >
            <Link
                to={path}
                className="group flex items-center gap-3.5 h-full px-5 py-4 rounded-xl bg-admin-card border border-admin-border 
                    shadow-admin-card hover:border-admin-primary/30 hover:shadow-sm transition-all duration-300 ease-out"
            >
                <div
                    className={`flex items-center justify-center shrink-0 size-10 rounded-xl ${iconBg} ${iconColor}
                        transition-transform duration-300 motion-safe:group-hover:scale-105`}
                >
                    <Icon size={22} strokeWidth={1.7} />
                </div>

                <div className="flex flex-col flex-1 min-w-0 gap-0.5">
                    <span className="text-[13px] font-medium text-admin-muted">
                        {title}
                    </span>

                    <span className="text-2xl font-semibold leading-tight tracking-tight text-admin-text tabular-nums">
                        {value}
                    </span>
                </div>

                <ArrowUpRight
                    size={16}
                    strokeWidth={1.7}
                    className="shrink-0 self-start text-admin-muted/50 group-hover:text-admin-primary transition-all 
                        duration-300 ease-out motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                />
            </Link>
        </motion.div>
    );
};
