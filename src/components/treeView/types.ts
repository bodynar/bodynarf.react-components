import type { BaseElementProps, ElementColor, ElementSize } from "@bbr/types";

/** A single node in the tree */
export type TreeNode = {
    /** Unique identifier */
    id: string;

    /** Display label */
    label: string;

    /** Bootstrap icon name (without `bi-` prefix) */
    icon?: string;

    /** Child nodes */
    children?: TreeNode[];

    /**
     * Whether this node is disabled.
     * @default false
     */
    disabled?: boolean;
};

/**
 * Style and form configuration for the BBR Checkbox rendered inside each tree node.
 * For assistive technology every checkbox is named by the label of its node
 */
export type TreeViewCheckboxConfig = {
    /** Bulma color applied to the checkbox */
    style?: ElementColor;

    /** Render the checkbox as a circle */
    rounded?: boolean;

    /** Size of the checkbox */
    size?: ElementSize;

    /** Fill the checkbox background with the accent color when checked */
    hasBackgroundColor?: boolean;

    /**
     * Keep the unchecked background transparent when `hasBackgroundColor` is true.
     * @see CheckBoxProps.fixBackgroundColor
     */
    fixBackgroundColor?: boolean;

    /**
     * Name of the checkbox inputs in the form.
     * Without it every checkbox is named by its generated `id`, like any other field
     */
    name?: string;
};

/** TreeView component props */
export type TreeViewProps = BaseElementProps & {
    /** Root-level nodes */
    nodes: TreeNode[];

    /**
     * Set of expanded node ids (controlled).
     * When provided the component is fully controlled.
     */
    expandedIds?: Set<string>;

    /**
     * Set of selected node ids.
     * When provided the component is fully controlled.
     * With checkboxes a parent counts as selected when all its descendants are in the set, even without its own id.
     */
    selectedIds?: Set<string>;

    /**
     * Allow selecting multiple nodes simultaneously.
     * A click toggles the node with all its descendants, Shift+Click selects a range of visible nodes
     * @default false
     */
    multiSelect?: boolean;

    /**
     * Show a checkbox next to each node label.
     * A checkbox shows the state of its node: checked, unchecked, or indeterminate when only some
     * of its descendants are selected.
     * Works with `multiSelect`: there a click on a checkbox or on a row toggles the node with all its descendants.
     * Without `multiSelect` the selection stays single: one node at a time, the other checkboxes are cleared.
     * When `checkboxConfig` is provided, checkboxes are shown automatically.
     * @default false
     */
    showCheckboxes?: boolean;

    /**
     * Optional configuration for the BBR Checkbox rendered in each node.
     * When provided, checkboxes are shown regardless of `showCheckboxes`.
     */
    checkboxConfig?: TreeViewCheckboxConfig;

    /**
     * Accent color used for the selected-node highlight.
     * @default ElementColor.Link  (blue)
     */
    selectionColor?: ElementColor;

    /**
     * Expand handler.
     * Receives the id of the node and its new state: `true` when it is expanded.
     * Called when the expander is clicked or Left / Right is pressed on the focused row
     */
    onToggleExpand?: (id: string, expanded: boolean) => void;

    /**
     * Selection change handler.
     * Receives the whole new set of the selected node ids in one call, whatever the number of the affected nodes:
     * a click, a keyboard activation or a Shift+Click on a range
     */
    onSelectionChange?: (selectedIds: Set<string>) => void;

    /**
     * Selection handler.
     * Receives the id of the node and its new state: `true` when it is selected.
     * Called for every affected node: a click with `multiSelect` affects the descendants, Shift+Click — the range
     * @deprecated [Will be removed in the next major version] Since v1.17 — use `onSelectionChange`: it reports
     * the whole selection in one call, while this handler is called once per node
     */
    onSelect?: (id: string, selected: boolean) => void;
};
