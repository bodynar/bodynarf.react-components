import { ReactNode } from "react";
import { matchPath } from "react-router";

import Home from "./home";
import Installation from "./installation";
import Changelog from "./changelog";

import aiNative from "./aiNative";
import componentsRoutes from "./components";
import controlsRoutes from "./controls";
import propsRoutes from "./props";
import hooksRoutes from "./hooks";
import utilsRoutes from "./utils";

/** What a group and a page of the registry have in common */
type RegistryEntry = {
    /** Text which will be displayed in menu */
    caption: string;

    /** Unique path: of a page, or of the page of a group */
    path: string;

    /**
     * What the page shows, in one line. The search finds pages by it and the quick search shows it under the
     * name; a group keeps it for its section page
     */
    description: string;
};

/** Menu group: the pages of one section */
export type MenuItem = RegistryEntry & {
    /** Sign of the section: a class of `bootstrap-icons` */
    icon: string;

    /** Other names of the section a visitor may type into the search */
    keywords?: ReadonlyArray<string>;

    /** Unique name */
    name: string;

    /** Child item as routes to pages */
    children: Array<RouteMenuItem>;

    /** Whether the group is collapsed by default */
    defaultCollapsed?: boolean;
};

/** Routing menu item */
export type RouteMenuItem = RegistryEntry & {
    /** Other names a visitor may type into the search: synonyms and joined forms */
    keywords?: ReadonlyArray<string>;

    /** Component responsible for UI */
    component: ReactNode;

    /** Version when component was added */
    createVersion?: string;

    /** Version when component was last updated */
    updateVersion?: string;

    /** Earlier documentation updates retained in the changelog */
    previousUpdates?: ReadonlyArray<string>;
};

const routeList: Array<RouteMenuItem | MenuItem> = [
    {
        caption: "Home",
        path: "/home",
        description: "What the library is, how to install it and what is new",
        keywords: ["overview", "about", "react", "bulma", "npm", "what's new", "whats new"],
        component: <Home />,
    },
    {
        caption: "Installation",
        path: "/installation",
        description: "Requirements, the install command, styles, the first component and import advice",
        keywords: ["setup", "gettingstarted", "dependencies", "imports", "bootstrap icons", "sass", "migration", "upgrade"],
        component: <Installation />,
        updateVersion: "2.0",
    },
    {
        caption: "Changelog",
        path: "/changelog",
        description: "Additions, updates and removals per version of the library",
        keywords: ["release notes", "releasenotes"],
        component: <Changelog />,
    },
    { ...aiNative },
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

/** Page as the menu, the breadcrumbs, the search and the page navigation see it */
export type FlatRoute = {
    /** Unique path */
    path: string;

    /** Text which will be displayed */
    caption: string;

    /** What the page shows, in one line */
    description: string;

    /** Other names a visitor may type into the search */
    keywords?: ReadonlyArray<string>;

    /** Group which owns the page; absent for the root pages and for the pages without a menu entry */
    group?: MenuItem;
};

/** Pages which have an address but no place in the menu */
const unlistedPages: Array<FlatRoute> = [
    {
        path: "/customization",
        caption: "Display Settings",
        description: "How the examples show sizes and colors: a dropdown or buttons",
        keywords: ["customization"],
    },
];

/** Groups of the menu, in menu order */
export const groups: Array<MenuItem> = routeList.filter(isRootMenuItem);

/** Pages of the groups: each one shows the pages of its group as tiles */
const sectionPages: Array<FlatRoute> = groups.map(group => ({
    path: group.path,
    caption: group.caption,
    description: group.description,
    keywords: group.keywords,
    group,
}));

/** Pages of the root of the menu: they have no group */
export const rootPages: Array<FlatRoute> = routeList.flatMap((item): Array<FlatRoute> =>
    isRootMenuItem(item) ? [] : [item]
);

/** Pages of one group in menu order */
const pagesOfGroup = (group: MenuItem): Array<FlatRoute> =>
    group.children.map(({ path, caption, description, keywords }) => ({ path, caption, description, keywords, group }));

/**
 * Get every page in menu order
 * @returns Root pages, pages of every group and pages without a menu entry
 */
export const flattenRoutes = (): Array<FlatRoute> => [
    ...rootPages,
    ...groups.flatMap(pagesOfGroup),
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
 * Find a page by its path: a page of the menu, a page without a menu entry or the page of a group.
 * The router decides what matches, so a path which it sends to another page has no page here either;
 * letter case, a trailing slash and percent escapes make no difference for both
 * @param path Path of the page
 * @returns Page, or `undefined` when the path is not in the registry
 */
export const findRouteItem = (path: string): FlatRoute | undefined => {
    const decoded = decodePath(path);

    return [...flattenRoutes(), ...sectionPages].find(item => matchPath(item.path, decoded) != null);
};

/** Whether the page is the page of its group: it shows the pages of the group, not one of them */
export const isSectionPage = (page: FlatRoute): boolean => page.group != null && page.path === page.group.path;

const sum = (values: Array<number>) => values.reduce((total, value) => total + value, 0);

// The start of the text, a character which is not an ASCII letter or digit, or a capital letter after a small one
const isWordStart = (text: string, at: number): boolean =>
    at === 0 || !/[a-z0-9]/i.test(text[at - 1]) || (/[a-z]/.test(text[at - 1]) && /[A-Z]/.test(text[at]));

// The forms of a word which find the same pages: the word itself and, for a plural, its singular
const formsOf = (word: string): Array<string> => {
    const singular = /ies$/.test(word)
        ? `${word.slice(0, -3)}y`
        : /(?:[sxz]|ch|sh)es$/.test(word) ? word.slice(0, -2)
        : /[^s]s$/.test(word) ? word.slice(0, -1)
        : word;

    return singular.length >= 3 && singular !== word ? [word, singular] : [word];
};

// Where a word is found in a text: at the start of a word, inside one, or nowhere; the word itself
// ranks above its singular. "use" starts the names of the hooks and sits inside "Carousel"
const textRank = (text: string, forms: Array<string>): number => {
    const lower = text.toLowerCase();
    let best = -1;

    for (let form = 0; form < forms.length; form++) {
        for (let at = lower.indexOf(forms[form]); at !== -1; at = lower.indexOf(forms[form], at + 1)) {
            const rank = Number(!isWordStart(text, at)) + form;

            if (best === -1 || rank < best) {
                best = rank;
            }
        }
    }

    return best;
};

// Whether one of the names has a word of a query. The word itself counts anywhere in a name, its singular only
// when it starts the name or a word of it: "tabs" finds "tab bar", not the "-tab-" of "sortable"
const hasWord = (names: ReadonlyArray<string>, forms: Array<string>): boolean => {
    const [word, singular] = forms;

    return names.some(name => {
        const lower = name.toLowerCase();

        if (lower.includes(word)) {
            return true;
        }

        for (let at = lower.indexOf(singular ?? word); at !== -1; at = lower.indexOf(singular ?? word, at + 1)) {
            if (isWordStart(lower, at)) {
                return true;
            }
        }

        return false;
    });
};

/** Where a word of a query was found in a page: the lower, the better; `-1` when nowhere */
const fieldRank = (page: FlatRoute, forms: Array<string>): number => {
    const caption = textRank(page.caption, forms);

    if (caption !== -1) {
        return caption;
    }

    // The word names the group: its pages stand above pages which carry the word in a keyword or in the description
    if (page.group != null && hasWord([page.group.caption], forms)) {
        return 2;
    }

    // A keyword of the page or a synonym of its group, like "form field" for Controls, stands with the other
    // keywords: above the pages which only mention the word in the description
    if (hasWord([...(page.group?.keywords ?? []), ...(page.keywords ?? [])], forms)) {
        return 3;
    }

    const description = textRank(page.description, forms);

    return description === -1 ? -1 : description + 4;
};

/** The words of a query: everything which is not a letter or a digit separates them */
export const wordsOf = (query: string): Array<string> =>
    query.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/**
 * Find pages for a query of the search: everything which is not a letter or a digit cuts the query into
 * words, and every word must be found in the name, a keyword or the description of the page, or in the name
 * or a keyword of its group; a plural finds the pages of its singular as well. The ranks of the words are
 * summed: names come first, then groups, keywords and descriptions, and a word which starts a word of the
 * text comes before one hidden inside another word; equals keep the order of the registry
 * @param query Text of the query in any letter case
 * @returns Pages, the closest first; a query without words gives the pages of the groups, in menu order
 */
export const searchRoutes = (query: string): Array<FlatRoute> => {
    const words = wordsOf(query).map(formsOf);
    const pages = flattenRoutes();

    // Home and Changelog sit on top of the menu already, the hints show what takes longer to find
    if (words.length === 0) {
        return pages.filter(page => page.group != null);
    }

    return pages
        .map(page => ({ page, ranks: words.map(forms => fieldRank(page, forms)) }))
        .filter(({ ranks }) => ranks.every(rank => rank !== -1))
        .sort((x, y) => sum(x.ranks) - sum(y.ranks))
        .map(({ page }) => page);
};

/** The pages before and after the given one */
export type RouteNeighbours = {
    previous?: FlatRoute;

    next?: FlatRoute;
};

/**
 * Neighbouring pages for the navigation at the end of a document.
 * The list of a group is a ring, so its last page is followed by its first one; the root pages form a ring of their own
 * @param path Path of the page
 * @returns The neighbours, or an empty object for a page that has no list
 */
export const neighbours = (path: string): RouteNeighbours => {
    const page = findRouteItem(path);

    if (page == null) {
        return {};
    }

    const list = page.group != null ? pagesOfGroup(page.group) : rootPages;
    const index = list.findIndex(item => item.path === page.path);

    if (index === -1) {
        return {};
    }

    return {
        previous: list[(index - 1 + list.length) % list.length],
        next: list[(index + 1) % list.length],
    };
};
