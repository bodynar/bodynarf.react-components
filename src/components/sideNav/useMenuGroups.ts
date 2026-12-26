import { useCallback, useEffect, useState } from "react";

import { findRouteItem, groups } from "@app/pages/routing";

const storageKey = (name: string): string => `bbr-menu-collapsed-${name}`;

export type MenuGroups = {
    /** Collapsed state of every group, by group name */
    collapsedGroups: Readonly<Record<string, boolean>>;

    toggleGroup: (name: string) => void;
};

/** Null when the storage is blocked or holds nothing */
const readStored = (name: string): string | null => {
    try {
        return localStorage.getItem(storageKey(name));
    } catch {
        return null;
    }
};

/** Collapsed state of the menu groups; the user's choice is kept in `localStorage` while the storage answers */
export const useMenuGroups = (pathname: string): MenuGroups => {
    const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>(() => {
        const activeGroupName = findRouteItem(pathname)?.group?.name;

        return Object.fromEntries(
            groups.map(group => {
                const stored = readStored(group.name);
                const fallback = group.defaultCollapsed ?? false;
                // A stored value of another kind gives way to the default of the group
                const isCollapsed = (stored === "true" ? true : stored === "false" ? false : fallback)
                    && group.name !== activeGroupName;

                return [group.name, isCollapsed] as const;
            })
        );
    });

    const activeGroup = findRouteItem(pathname)?.group;

    // The stored state is left alone: it only records what the user toggled.
    // The effect runs on every address change too: a group folded by hand must open again
    // as soon as one of its pages becomes the active one
    useEffect(() => {
        if (activeGroup == null) {
            return;
        }

        setCollapsedGroups(current =>
            current[activeGroup.name]
                ? { ...current, [activeGroup.name]: false }
                : current
        );
    }, [activeGroup, pathname]);

    const toggleGroup = useCallback((name: string) => {
        const next = !(collapsedGroups[name] ?? false);

        setCollapsedGroups({ ...collapsedGroups, [name]: next });

        try {
            localStorage.setItem(storageKey(name), String(next));
        } catch {
            // The storage is blocked or full: the group stays folded in this page alone
        }
    }, [collapsedGroups]);

    return { collapsedGroups, toggleGroup };
};
