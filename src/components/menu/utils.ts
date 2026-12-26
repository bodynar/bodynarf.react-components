import type { MenuSectionConfig } from "./types";

/**
 * Key of a section of the menu: `id`, then its `label`, then the position.
 * Set `id` when the sections change and a section without a label must keep its state through the re-renders
 */
export const getSectionKey = (section: MenuSectionConfig, index: number): string | number => section.id ?? section.label ?? index;
