import { FC, useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

/** Component that scrolls to anchor element on location change or resets scroll to top */
const ScrollToAnchor: FC = () => {
    const location = useLocation();

    useLayoutEffect(() => {
        if (!location.hash) {
            window.scrollTo(0, 0);

            return;
        }

        // The browser percent-encodes the characters of the hash that are not ASCII (the «→» of five headings),
        // so the id is decoded back; a malformed sequence stays as it is and is not found, as before
        let targetId = location.hash.slice(1);

        try {
            targetId = decodeURIComponent(targetId);
        } catch {
            // keep the id as it is
        }

        const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth";
        let frame = 0;

        const tryScroll = () => {
            const el = document.getElementById(targetId);

            if (el) {
                el.scrollIntoView({ behavior, block: "start" });
            } else {
                frame = requestAnimationFrame(tryScroll);
            }
        };

        frame = requestAnimationFrame(tryScroll);

        return () => cancelAnimationFrame(frame);
    }, [location]);

    return null;
};

export default ScrollToAnchor;
