import { type FC, type MouseEvent, useCallback } from "react";

import { getClassName, isNotNullish } from "@bodynarf/utils";

import CheckBox from "@bbr/components/primitives/checkbox";

import Icon from "@bbr/components/icon";
import type { TreeNode, TreeViewCheckboxConfig } from "../types";
import { getTreeNodeDomId } from "../utils";

// ─── Aggregate checkbox state ─────────────────────────────────────────────────

type CheckState = { checked: boolean; indeterminate: boolean };

/**
 * Computes the visual checkbox state for a node based on the selection state
 * of all its non-disabled descendants.
 *
 * - Leaf node: mirrors `selectedIds.has(node.id)`.
 * - Parent node:
 *   - all non-disabled descendants selected   → checked
 *   - no  non-disabled descendants selected   → unchecked
 *   - some non-disabled descendants selected  → indeterminate
 */
function computeCheckState(node: TreeNode, selectedIds: Set<string>, multiSelect: boolean): CheckState {
    if (!multiSelect || !node.children?.length) {
        return { checked: selectedIds.has(node.id), indeterminate: false };
    }

    let total = 0;
    let selectedCount = 0;

    function walk(list: TreeNode[]): void {
        for (const n of list) {
            if (!n.disabled) {
                total++;

                if (selectedIds.has(n.id)) {
                    selectedCount++;
                }
            }

            if (n.children?.length) {
                walk(n.children);
            }
        }
    }

    walk(node.children);

    if (total === 0) {
        return { checked: selectedIds.has(node.id), indeterminate: false };
    }

    if (selectedCount === total) {
        return { checked: true, indeterminate: false };
    }
    if (selectedCount === 0) {
        return { checked: false, indeterminate: false };
    }

    return { checked: false, indeterminate: true };
}

// ─────────────────────────────────────────────────────────────────────────────

/** Props for {@link TreeNodeItem} - single tree node item */
type TreeNodeItemProps = {
    /** The tree node data */
    node: TreeNode;

    /** The depth of the node in the tree */
    depth: number;

    /** Position of the node among its siblings, from `0` */
    index: number;

    /** Amount of the siblings including the node */
    siblingsCount: number;

    /** Prefix of the DOM `id` of the node row, one per tree instance */
    idPrefix: string;

    /** Set of expanded node IDs */
    expandedIds: Set<string>;

    /** Set of selected node IDs */
    selectedIds: Set<string>;

    /** ID of the currently focused node */
    focusedId: string | undefined;

    /** ID of the row that stays in the Tab order */
    tabStopId: string | undefined;

    /** Whether multiple nodes can be selected */
    multiSelect: boolean;

    /** Whether checkboxes are shown */
    showCheckboxes: boolean;

    /** Configuration for checkboxes */
    checkboxConfig: TreeViewCheckboxConfig | undefined;

    /**
     * Expand handler.
     * Receives the node id and its new state: the expander is clicked or Left / Right is pressed on the focused row
     */
    onToggleExpand: (id: string, expanded: boolean) => void;

    /**
     * Selection handler.
     * Receives the node id and the Shift key state of the click; a keyboard activation passes `false`
     */
    onSelect: (id: string, shiftKey: boolean) => void;

    /** Called with the node id when its row or its checkbox receives focus */
    onFocusNode: (id: string) => void;
};

/** Renders a single tree node with its children */
const TreeNodeItem: FC<TreeNodeItemProps> = ({
    node,
    depth,
    index,
    siblingsCount,
    idPrefix,
    expandedIds,
    selectedIds,
    focusedId,
    tabStopId,
    multiSelect,
    showCheckboxes,
    checkboxConfig,
    onToggleExpand,
    onSelect,
    onFocusNode
}) => {
    const isExpanded = expandedIds.has(node.id);
    const isSelected = selectedIds.has(node.id);
    const isFocused = node.id === focusedId;
    const hasChildren = isNotNullish(node.children) && node.children!.length > 0;
    const useCheckboxes = showCheckboxes || isNotNullish(checkboxConfig);

    const checkState = useCheckboxes ? computeCheckState(node, selectedIds, multiSelect) : undefined;

    // Expand/collapse — stop propagation so the row click is not triggered
    const handleToggle = useCallback(
        (e: MouseEvent) => {
            if (!hasChildren) {
                return;
            }

            e.stopPropagation();
            onToggleExpand(node.id, !isExpanded);
        },
        [hasChildren, node.id, isExpanded, onToggleExpand]
    );

    // Row click — carries Shift state. The click on the checkbox of the row is the checkbox's own
    const handleRowClick = useCallback(
        (e: MouseEvent<HTMLDivElement>) => {
            const checkboxWrapper = (e.target as Element).closest(".bbr-tree-view__checkbox-wrapper");

            if (node.disabled || isNotNullish(checkboxWrapper)) {
                return;
            }

            onSelect(node.id, e.shiftKey);
        },
        [node.id, node.disabled, onSelect]
    );

    // BBR Checkbox change — plain toggle, no range/multi modifier
    const handleCheckboxChange = useCallback(() => {
        if (node.disabled) {
            return;
        }

        onSelect(node.id, false);
    }, [node.id, node.disabled, onSelect]);

    const rowClassName = getClassName([
        "bbr-tree-view__node",
        isSelected ? "is-active" : "",
        isFocused ? "bbr-tree-view__node--focused" : "",
        node.disabled ? "bbr-tree-view__node--disabled" : "is-clickable"
    ]);

    return (
        // `onFocus` bubbles: a row reports the focus of its own `li` alone, not of a row nested in it
        <li
            role="treeitem"
            aria-level={depth + 1}
            aria-posinset={index + 1}
            aria-selected={isSelected}
            aria-setsize={siblingsCount}
            className="bbr-tree-view__item"
            id={getTreeNodeDomId(idPrefix, node.id)}
            tabIndex={node.id === tabStopId ? 0 : -1}
            aria-disabled={node.disabled || undefined}
            aria-expanded={hasChildren ? isExpanded : undefined}

            onFocus={(event) => {
                if (event.target === event.currentTarget) {
                    onFocusNode(node.id);
                }
            }}
        >
            {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- a mouse target only: Enter and Space act on the focused tree item around it */}
            <div className={rowClassName} onClick={handleRowClick} style={{ paddingLeft: `${depth * 1.25 + 0.5}rem` }}>
                {/* Expand toggle: a mouse target only, the keyboard uses Left / Right */}
                <span
                    aria-hidden="true"
                    onClick={hasChildren ? handleToggle : undefined}
                    className={getClassName(["bbr-tree-view__toggle", hasChildren ? "is-clickable" : "bbr-tree-view__toggle--leaf"])}
                >
                    {hasChildren ? <Icon className="bbr-tree-view__icon" name={`chevron-${isExpanded ? "down" : "right"}`} /> : null}
                </span>

                {useCheckboxes ? (
                    <span onFocus={() => onFocusNode(node.id)} className="bbr-tree-view__checkbox-wrapper">
                        <CheckBox
                            ariaLabel={node.label}
                            disabled={node.disabled}
                            size={checkboxConfig?.size}
                            name={checkboxConfig?.name}
                            style={checkboxConfig?.style}
                            checked={checkState!.checked}
                            rounded={checkboxConfig?.rounded}
                            onValueChange={handleCheckboxChange}
                            indeterminate={checkState!.indeterminate}
                            hasBackgroundColor={checkboxConfig?.hasBackgroundColor}
                            fixBackgroundColor={checkboxConfig?.fixBackgroundColor}
                        />
                    </span>
                ) : null}

                {/* Node icon */}
                {isNotNullish(node.icon) ? <Icon name={node.icon} className="bbr-tree-view__icon" /> : null}

                {/* Label */}
                <span className="bbr-tree-view__label">{node.label}</span>
            </div>

            {/* Children */}
            {hasChildren && isExpanded ? (
                <ul role="group" className="bbr-tree-view__children">
                    {node.children!.map((child, childIndex) => (
                        <TreeNodeItem
                            key={child.id}

                            node={child}
                            depth={depth + 1}
                            index={childIndex}
                            idPrefix={idPrefix}
                            onSelect={onSelect}
                            tabStopId={tabStopId}
                            focusedId={focusedId}
                            expandedIds={expandedIds}
                            selectedIds={selectedIds}
                            multiSelect={multiSelect}
                            onFocusNode={onFocusNode}
                            onToggleExpand={onToggleExpand}
                            showCheckboxes={showCheckboxes}
                            checkboxConfig={checkboxConfig}
                            siblingsCount={node.children!.length}
                        />
                    ))}
                </ul>
            ) : null}
        </li>
    );
};

export default TreeNodeItem;
