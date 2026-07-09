import { motion, useScroll, useTransform } from "framer-motion";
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

    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start end", "end start"],
    });

    const opacity = useTransform(
        scrollYProgress,
        [0, 0.2, 0.3, 0.7, 0.8, 1],
        [0, 0.2, 1, 1, 0.2, 0]
    );

    return (
        <motion.div
            ref={ref}
            style={{ opacity }}
            className={className}
        >
            {children}
        </motion.div>
    );
}