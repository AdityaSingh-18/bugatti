import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

import { dashboardContent } from "../../../data/dashboardData";

export const ContentOverview = () => {
    const reduceMotion = useReducedMotion();

    return (
        <motion.section
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
                duration: 0.45,
                delay: reduceMotion ? 0 : 0.2,
                ease: [0.22, 1, 0.36, 1],
            }}
            className="bg-admin-card border border-admin-border rounded-2xl shadow-admin-card overflow-hidden"
        >
            <div className="flex items-center justify-between px-5 py-5 border-b border-admin-border">

                <h2 className="text-lg font-semibold tracking-tight text-admin-text">
                    Content Management
                </h2>

                <span className="text-xs font-medium text-admin-muted bg-admin-sidebar px-3 py-1.5 rounded-full">
                    {dashboardContent.length} Sections
                </span>
            </div>

            <div className="px-3 py-2">
                {dashboardContent.map((item) => {
                    const Icon = item.icon;

                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            className="group flex items-center gap-3.5 px-3 py-3 rounded-xl hover:bg-admin-bg 
                                transition-colors duration-200 ease-out"
                        >
                            <div className="flex items-center justify-center shrink-0 size-10 rounded-xl bg-admin-sidebar
                                text-admin-primary group-hover:bg-admin-primary-light transition-colors duration-200"
                            >
                                <Icon size={19} strokeWidth={1.7} />
                            </div>

                            <div className="flex flex-col flex-1 min-w-0 gap-0.5">

                                <span className="text-sm font-medium text-admin-text">
                                    {item.name}
                                </span>

                                <span className="text-xs text-admin-muted">
                                    {item.description}
                                </span>
                            </div>

                            <ChevronRight
                                size={17}
                                strokeWidth={1.7}
                                className="shrink-0 text-admin-muted/60 group-hover:text-admin-primary
                                    motion-safe:group-hover:translate-x-1 transition-all duration-200 ease-out"
                            />
                        </Link>
                    );
                })}
            </div>
        </motion.section>
    );
};
