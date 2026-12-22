import { motion, useInView } from "framer-motion";
import { useRef } from "react";

type Props = {
    children: React.ReactNode;
    className?: string;
};

export default function RevealSection({
    children,
    className,
}: Props) {
    const ref = useRef<HTMLDivElement>(null);
    const isInView = useInView(ref, { once: true, amount: "some" });

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, filter: "blur(20px)" }}
            animate={isInView ? { opacity: 1, filter: "blur(0px)" } : {}}
            transition={{ duration: 1, ease: "linear" }}
            className={className}
        >
            {children}
        </motion.div>
    );
}
