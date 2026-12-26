import { FC, MouseEvent, useCallback } from "react";

import { Icon } from "@bodynarf/react.components";
import { useClipboard } from "@bodynarf/react.components/hooks";

import "./styles.scss";

/** Anchor heading props type */
type AnchorHeadingProps = {
    /** Heading text */
    caption: string;

    /** Is caption must be highlighted as code */
    captionIsCode?: boolean;
};

/**
 * Get the address of the current route without the anchor of an example.
 * With HashRouter the address looks like `origin/base/#/route#anchor`: the query string
 * of the address is dropped, and everything after the second `#` is cut off
 */
const getBaseUrl = (): string => {
    const { origin, pathname, hash } = window.location;
    const route = hash.split("?")[0];
    const secondHash = route.indexOf("#", 1);

    return origin + pathname + (secondHash === -1 ? route : route.slice(0, secondHash));
};

/**
 * Heading of an example with a real link to it.
 * A plain click copies the address of the example and shows a toast;
 * a click with a modifier key opens the address as any link does.
 */
const AnchorHeading: FC<AnchorHeadingProps> = ({ caption, captionIsCode = false }) => {
    const anchor = caption.toLowerCase().replace(/\s+/g, "-");
    const { copy, copied } = useClipboard(1500);

    const href = `${getBaseUrl()}#${anchor}`;

    const handleClick = useCallback((event: MouseEvent<HTMLAnchorElement>) => {
        // The browser handles a modified click itself: it opens the address in a new tab or window
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
            return;
        }

        event.preventDefault();

        copy(href);

        window.history.replaceState(null, "", href);
    }, [copy, href]);

    return (
        <h3
            id={anchor}
            className="anchor-heading"
        >
            <a
                href={href}
                onClick={handleClick}
                className="anchor-heading__link"
                title="Copy the link to the example"
            >
                {captionIsCode
                    ? <code>{caption}</code>
                    : caption
                }
                <span className="anchor-heading__icon">
                    <Icon name="link-45deg" />
                </span>
            </a>
            {copied === true
                ? (
                    <span
                        className="anchor-heading__toast"
                        role="status"
                    >
                        Link copied to clipboard
                    </span>
                )
                : null
            }
        </h3>
    );
};

export default AnchorHeading;
