import { type FC, type FocusEvent, type KeyboardEvent, useCallback, useId, useMemo, useState } from "react";

import { getClassName, isNotNullish, isNullish } from "@bodynarf/utils";

import { getTabStopIndex, useElementRef, useKeyboardNavigation } from "@bbr/hooks";
import { getElementColorClassName, mapDataAttributes } from "@bbr/utils";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { TreeNode, TreeViewProps } from "../types";
import TreeNodeItem from "../components";

// ─── Flat-visible list ────────────────────────────────────────────────────────

type FlatEntry = {
    id: string;
    parentId: string | undefined;
    hasChildren: boolean;
    disabled: boolean;
};

function buildFlatVisible(
    nodes: TreeNode[],
    expandedIds: Set<string>,
    parentId: string | undefined = undefined,
    acc: FlatEntry[] = []
): FlatEntry[] {
    for (const node of nodes) {
        const hasChildren = (node.children?.length ?? 0) > 0;
        acc.push({ id: node.id, parentId, hasChildren, disabled: node.disabled ?? false });

        if (hasChildren && expandedIds.has(node.id)) {
            buildFlatVisible(node.children!, expandedIds, node.id, acc);
        }
    }

    return acc;
}

// ─── All-descendants helper ───────────────────────────────────────────────────

/** Returns IDs of all non-disabled descendants of `targetId` in the full tree. */
function getAllDescendantIds(nodes: TreeNode[], targetId: string): string[] {
    const result: string[] = [];

    function collectNonDisabled(nodeList: TreeNode[]): void {
        for (const node of nodeList) {
            if (!node.disabled) {
                result.push(node.id);
            }

            if (node.children?.length) {
                collectNonDisabled(node.children);
            }
        }
    }

    function find(nodeList: TreeNode[]): boolean {
        for (const node of nodeList) {
            if (node.id === targetId) {
                collectNonDisabled(node.children ?? []);

                return true;
            }

            if (node.children?.length && find(node.children)) {
                return true;
            }
        }

        return false;
    }

    find(nodes);

    return result;
}

/** A parent with checkboxes is selected when all its descendants are, the same rule its checkbox follows */
function isNodeSelected(nodes: TreeNode[], selectedIds: Set<string>, useCheckboxes: boolean, id: string): boolean {
    if (useCheckboxes) {
        const descendants = getAllDescendantIds(nodes, id);

        if (descendants.length > 0) {
            return descendants.every((descendantId) => selectedIds.has(descendantId));
        }
    }

    return selectedIds.has(id);
}

// ─────────────────────────────────────────────────────────────────────────────

const emptySet = new Set<string>();

/** Selector of a node row: the element the roving tabindex lives on */
const TREE_ITEM_SELECTOR = '[role="treeitem"]';

/**
 * Hierarchical tree view with expand/collapse and selection support.
 * The rows form a single Tab stop: Up / Down, Home / End move between them, Right expands a collapsed node
 * or goes to its first child, Left collapses an expanded node or goes to its parent, Enter / Space toggle the selection.
 * Every change of the selection is reported as a whole through `onSelectionChange` in one call
 */
const TreeView: FC<TreeViewProps> = ({
    nodes,
    expandedIds: controlledExpanded,
    selectedIds: controlledSelected,
    multiSelect = false,
    showCheckboxes = false,
    checkboxConfig,
    selectionColor,
    onToggleExpand,
    onSelectionChange,
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- a deprecated prop stays supported until it is removed
    onSelect,

    className,
    title,
    data
}) => {
    const isControlledExpand = controlledExpanded !== undefined;
    const isControlledSelect = controlledSelected !== undefined;
    const useCheckboxes = showCheckboxes || isNotNullish(checkboxConfig);

    const [internalExpanded, setInternalExpanded] = useState<Set<string>>(emptySet);
    const [internalSelected, setInternalSelected] = useState<Set<string>>(emptySet);
    const [focusedId, setFocusedId] = useState<string | undefined>(undefined);
    const [lastSelectedId, setLastSelectedId] = useState<string | undefined>(undefined);

    const containerRef = useElementRef<HTMLDivElement>();
    const idPrefix = useId();

    const expandedIds = useMemo(
        () => (isControlledExpand ? controlledExpanded! : internalExpanded),
        [isControlledExpand, controlledExpanded, internalExpanded]
    );
    const selectedIds = useMemo(
        () => (isControlledSelect ? controlledSelected! : internalSelected),
        [isControlledSelect, controlledSelected, internalSelected]
    );

    const flatVisible = useMemo(() => buildFlatVisible(nodes, expandedIds), [nodes, expandedIds]);

    // ── Expand/collapse ────────────────────────────────────────────────────────

    const handleToggleExpand = useCallback(
        (id: string, expanded: boolean) => {
            if (!isControlledExpand) {
                setInternalExpanded((prev) => {
                    const next = new Set(prev);
                    if (expanded) {
                        next.add(id);
                    } else {
                        next.delete(id);
                    }

                    return next;
                });
            }

            onToggleExpand?.(id, expanded);
        },
        [isControlledExpand, onToggleExpand]
    );

    // ── Selection with Shift modifier ─────────────────────────────────────────

    const handleSelectWithModifiers = useCallback(
        (id: string, shiftKey: boolean) => {
            setFocusedId(id);

            /** Applies the next selection and reports it in one call */
            const applySelection = (next: Set<string>): void => {
                if (!isControlledSelect) {
                    setInternalSelected(next);
                }

                onSelectionChange?.(next);
            };

            if (!multiSelect) {
                // Single-select: toggle clicked node, clear others
                const isNowSelected = !isNodeSelected(nodes, selectedIds, useCheckboxes, id);

                applySelection(isNowSelected ? new Set([id]) : emptySet);
                onSelect?.(id, isNowSelected);
                setLastSelectedId(id);

                return;
            }

            // ── multiSelect ──────────────────────────────────────────────────────

            if (shiftKey && lastSelectedId) {
                const fromIdx = flatVisible.findIndex((n) => n.id === lastSelectedId);
                const toIdx = flatVisible.findIndex((n) => n.id === id);

                if (fromIdx >= 0 && toIdx >= 0) {
                    const lo = Math.min(fromIdx, toIdx);
                    const hi = Math.max(fromIdx, toIdx);
                    const rangeEntries = flatVisible.slice(lo, hi + 1).filter((n) => !n.disabled);

                    // Include each range node + all its descendants (for parent propagation)
                    const allIds = [...new Set(rangeEntries.flatMap((entry) => [entry.id, ...getAllDescendantIds(nodes, entry.id)]))];

                    const clickedIsSelected = isNodeSelected(nodes, selectedIds, useCheckboxes, id);
                    const next = new Set(selectedIds);

                    if (clickedIsSelected) {
                        // Clicked is already selected → toggle every node in the range
                        allIds.forEach((rid) =>
                            isNodeSelected(nodes, selectedIds, useCheckboxes, rid) ? next.delete(rid) : next.add(rid)
                        );
                    } else {
                        // Clicked is not selected → select all in range
                        allIds.forEach((rid) => next.add(rid));
                    }

                    applySelection(next);

                    if (clickedIsSelected) {
                        allIds.forEach((rid) => onSelect?.(rid, !isNodeSelected(nodes, selectedIds, useCheckboxes, rid)));
                    } else {
                        allIds.forEach((rid) => onSelect?.(rid, true));
                    }
                }
                // Anchor (lastSelectedId) stays unchanged on Shift-click
            } else {
                // Plain click: toggle clicked + all its descendants
                const descendants = getAllDescendantIds(nodes, id);
                const isNowSelected = !isNodeSelected(nodes, selectedIds, useCheckboxes, id);
                const affectedIds = [id, ...descendants];

                const next = new Set(selectedIds);

                affectedIds.forEach((rid) => (isNowSelected ? next.add(rid) : next.delete(rid)));

                applySelection(next);
                affectedIds.forEach((rid) => onSelect?.(rid, isNowSelected));
                setLastSelectedId(id);
            }
        },
        [multiSelect, selectedIds, isControlledSelect, lastSelectedId, flatVisible, nodes, useCheckboxes, onSelectionChange, onSelect]
    );

    // ── Keyboard navigation: roving tabindex ──────────────────────────────────

    const { handleKeyDown: handleArrowKeys } = useKeyboardNavigation({
        containerRef,
        itemSelector: TREE_ITEM_SELECTOR,
        orientation: "vertical"
    });

    // Moves the focus to a visible row by its index in the flat list: the rows are rendered in its order
    const focusVisibleIndex = useCallback(
        (index: number) => {
            containerRef.current?.querySelectorAll<HTMLElement>(TREE_ITEM_SELECTOR)[index]?.focus();
        },
        [containerRef]
    );

    const handleKeyDown = useCallback(
        (e: KeyboardEvent<HTMLDivElement>) => {
            handleArrowKeys(e);

            if (e.defaultPrevented || !(e.target instanceof HTMLElement)) {
                return;
            }

            // The key belongs to a nested control, a checkbox: the control acts on its own
            if (e.target.closest(TREE_ITEM_SELECTOR) !== e.target) {
                return;
            }

            const idx = focusedId === undefined ? -1 : flatVisible.findIndex((n) => n.id === focusedId);
            const current = flatVisible[idx];

            // Nothing is focused, or the focused row is not visible anymore
            if (isNullish(current)) {
                return;
            }

            switch (e.key) {
                case "ArrowRight": {
                    e.preventDefault();

                    if (current.hasChildren && !expandedIds.has(current.id)) {
                        handleToggleExpand(current.id, true);
                    } else if (current.hasChildren) {
                        // The first enabled child follows the expanded row
                        const firstChild = flatVisible.findIndex((n, i) => i > idx && n.parentId === current.id && !n.disabled);

                        if (firstChild !== -1) {
                            focusVisibleIndex(firstChild);
                        }
                    }

                    break;
                }
                case "ArrowLeft": {
                    e.preventDefault();

                    if (current.hasChildren && expandedIds.has(current.id)) {
                        handleToggleExpand(current.id, false);
                    } else if (current.parentId) {
                        focusVisibleIndex(flatVisible.findIndex((n) => n.id === current.parentId));
                    }

                    break;
                }
                case " ":
                case "Enter": {
                    e.preventDefault();

                    if (!current.disabled) {
                        handleSelectWithModifiers(current.id, false);
                    }

                    break;
                }
                default:
                    break;
            }
        },
        [handleArrowKeys, focusedId, flatVisible, expandedIds, handleToggleExpand, handleSelectWithModifiers, focusVisibleIndex]
    );

    // Only clear the focused node when focus truly leaves the tree (not to a child element)
    const handleBlur = useCallback(
        (e: FocusEvent<HTMLDivElement>) => {
            if (!containerRef.current?.contains(e.relatedTarget as Node)) {
                setFocusedId(undefined);
            }
        },
        [containerRef]
    );

    // The row that stays in the Tab order: the focused one, else the first enabled selected or the first enabled
    const tabStopId = useMemo(() => {
        const focused = focusedId === undefined ? undefined : flatVisible.find((n) => n.id === focusedId);

        if (focused !== undefined && !focused.disabled) {
            return focused.id;
        }

        const defaultIndex = getTabStopIndex(flatVisible.map((n) => ({ disabled: n.disabled, selected: selectedIds.has(n.id) })));

        return defaultIndex === -1 ? undefined : flatVisible[defaultIndex]?.id;
    }, [focusedId, flatVisible, selectedIds]);

    // ─────────────────────────────────────────────────────────────────────────────

    const dataAttributes = mapDataAttributes(data);

    const elClassName = getClassName(["bbr-tree-view", className, getElementColorClassName(selectionColor)]);

    return (
        <div
            {...dataAttributes}

            role="tree"
            title={title}
            ref={containerRef}
            onBlur={handleBlur}
            className={elClassName}
            onKeyDown={handleKeyDown}
            aria-multiselectable={multiSelect || undefined}
        >
            <ul role="none" className="bbr-tree-view__root">
                {nodes.map((node, index) => (
                    <TreeNodeItem
                        key={node.id}

                        depth={0}
                        node={node}
                        index={index}
                        idPrefix={idPrefix}
                        tabStopId={tabStopId}
                        focusedId={focusedId}
                        expandedIds={expandedIds}
                        selectedIds={selectedIds}
                        multiSelect={multiSelect}
                        onFocusNode={setFocusedId}
                        siblingsCount={nodes.length}
                        showCheckboxes={showCheckboxes}
                        checkboxConfig={checkboxConfig}
                        onToggleExpand={handleToggleExpand}
                        onSelect={handleSelectWithModifiers}
                    />
                ))}
            </ul>
        </div>
    );
};

export default TreeView;
