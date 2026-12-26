import { shouldOpenUpward } from "@bbr/utils";

/** Fit an open Dropdown or Multiselect menu horizontally before measuring its wrapped height. */
export const watchDropdownPlacement = (
    container: HTMLElement,
    menu: HTMLElement,
    compact: boolean,
    setOpenUp: (up: boolean) => void
): (() => void) | undefined => {
    if (!compact) {
        setOpenUp(shouldOpenUpward(container, menu));
        return undefined;
    }

    const place = () => {
        const { left, right } = container.getBoundingClientRect();
        const viewport = document.documentElement.clientWidth || window.innerWidth;
        const spaceRight = viewport - left;
        const spaceLeft = right;
        menu.style.maxWidth = `${Math.max(spaceLeft, spaceRight)}px`;

        // Keep the requested alignment whenever the menu fits on that side.
        const alignRight = container.classList.contains("is-right") ? menu.offsetWidth <= spaceLeft : menu.offsetWidth > spaceRight;
        menu.style.left = alignRight ? "auto" : "0";
        menu.style.right = alignRight ? "0" : "auto";
        setOpenUp(shouldOpenUpward(container, menu));
    };

    place();
    window.addEventListener("resize", place);
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(place);
    observer?.observe(container);

    return () => {
        observer?.disconnect();
        window.removeEventListener("resize", place);
        menu.style.maxWidth = "";
        menu.style.left = "";
        menu.style.right = "";
    };
};
