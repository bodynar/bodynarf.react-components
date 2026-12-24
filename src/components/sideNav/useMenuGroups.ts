import { useCallback, useEffect, useState } from "react";

import { findRouteItem, groups } from "@app/pages/routing";

const storageKey = (name: string): string => `bbr-menu-collapsed-${name}`;

export type MenuGroups = {
    /** Collapsed state of every group, by group name */
    collapsedGroups: Readonly<Record<string, boolean>>;

    toggleGroup: (name: string) => void;
};

/** Collapsed state of the menu groups, kept in `localStorage` */
export const useMenuGroups = (pathname: string): MenuGroups => {
    const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>(() => {
        const activeGroupName = findRouteItem(pathname)?.group?.name;

        return Object.fromEntries(
            groups.map(group => {
                const stored = localStorage.getItem(storageKey(group.name));
                const fallback = group.defaultCollapsed ?? false;
                const isCollapsed = (stored === null ? fallback : stored === "true")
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

        localStorage.setItem(storageKey(name), String(next));
        setCollapsedGroups({ ...collapsedGroups, [name]: next });
    }, [collapsedGroups]);

    return { collapsedGroups, toggleGroup };
};
