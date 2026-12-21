import { ReactNode } from "react";
import { matchPath } from "react-router";

import Home from "./home";
import Changelog from "./changelog";

import componentsRoutes from "./components";
import controlsRoutes from "./controls";
import propsRoutes from "./props";
import hooksRoutes from "./hooks";
import utilsRoutes from "./utils";

/** Menu single item */
export type MenuItem = {
    /** Text which will be displayed in menu */
    caption: string;

    /** Unique name */
    name: string;

    /** Child item as routes to pages */
    children: Array<RouteMenuItem>;

    /** Whether the group is collapsed by default */
    defaultCollapsed?: boolean;
};

/** Routing menu item */
export type RouteMenuItem = Omit<MenuItem, "children" | "name"> & {
    /** Unique path */
    path: string;

    /** Component responsible for UI */
    component: ReactNode;

    /** Version when component was added */
    createVersion?: string;

    /** Version when component was last updated */
    updateVersion?: string;
};

const routeList: Array<RouteMenuItem | MenuItem> = [
    {
        caption: "Home",
        path: "/home",
        component: <Home />,
    } as RouteMenuItem & Partial<Pick<MenuItem, "children">>,
    {
        caption: "Changelog",
        path: "/changelog",
        component: <Changelog />,
    } as RouteMenuItem & Partial<Pick<MenuItem, "children">>,
    { ...componentsRoutes },
    { ...controlsRoutes },
    { ...propsRoutes },
    { ...hooksRoutes },
    { ...utilsRoutes },
];

export default routeList;

/**
 * Type guard for menu items
 * @param item Menu item
 * @returns Is item member of `MenuItem` type
 */
export const isRootMenuItem = (item: MenuItem | RouteMenuItem): item is MenuItem => {
    return "children" in item;
};

/** Page as the menu, the breadcrumbs and the search see it */
export type FlatRoute = {
    /** Unique path */
    path: string;

    /** Text which will be displayed */
    caption: string;

    /** Group which owns the page; absent for the root pages and for the pages without a menu entry */
    group?: MenuItem;
};

/** Pages which have an address but no place in the menu */
const unlistedPages: Array<FlatRoute> = [
    { path: "/customization", caption: "Display Settings" },
];

/**
 * Get every page in menu order
 * @returns Root pages, pages of every group and pages without a menu entry
 */
export const flattenRoutes = (): Array<FlatRoute> => [
    ...routeList.flatMap((item): Array<FlatRoute> =>
        isRootMenuItem(item)
            ? item.children.map(child => ({
                path: child.path,
                caption: child.caption,
                group: item,
            }))
            : [item]
    ),
    ...unlistedPages,
];

/** Read a path as the router does: every segment is decoded, a slash inside a segment stays encoded */
const decodePath = (path: string) => {
    try {
        return path.split("/").map(segment => decodeURIComponent(segment).replace(/\//g, "%2F")).join("/");
    } catch {
        return path;
    }
};

/**
 * Find a page by its path.
 * The router decides what matches, so a path which it sends to another page has no page here either;
 * letter case, a trailing slash and percent escapes make no difference for both
 * @param path Path of the page
 * @returns Page, or `undefined` when the path is not in the registry
 */
export const findRouteItem = (path: string): FlatRoute | undefined => {
    const decoded = decodePath(path);

    return flattenRoutes().find(item => matchPath(item.path, decoded) != null);
};
