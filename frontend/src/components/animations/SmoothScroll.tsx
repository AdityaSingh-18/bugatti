import { useEffect } from "react";
import Lenis from "lenis";

export const SmoothScroll = () => {
    useEffect(() => {
        const lenis = new Lenis({
            autoRaf: true,
            duration: 1.5,
        });

        return () => lenis.destroy();
    }, []);

    return null;
}