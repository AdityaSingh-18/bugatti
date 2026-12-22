import { useState } from "react";

import { bugatti2 } from "../../assets/svgs/bugatti2.tsx";

export const FooterLogo = () => {
    const [mouse, setMouse] = useState({ x: 0, y: 0 });

    return (
        <div
            onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();

                setMouse({
                    x: e.clientX - rect.left,
                    y: e.clientY - rect.top,
                });
            }}
            style={{
                maskImage: `radial-gradient(circle at ${mouse.x}px ${mouse.y}px, rgb(0,0,0)_0%, rgba(0,0,0,0)_60%))`,
                WebkitMaskImage: `radial-gradient(circle at ${mouse.x}px ${mouse.y}px, white 0%, transparent 450px)`,
            }}
        >
            {bugatti2}
        </div>
    );
};