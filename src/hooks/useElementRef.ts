import { useRef } from "react";

/**
 * Ref of an element, the same as `useRef<T>(null)`.
 * Its type fits the `ref` attribute with the types of React 18 and of React 19 alike:
 * they declare `current` differently
 *
 * @template T - Element type
 * @returns Ref object with `null` inside
 */
export const useElementRef = <T extends HTMLElement = HTMLElement>() => useRef<T>(null);

/** Type of the ref of an element: what {@link useElementRef} returns with the installed React types */
export type ElementRef<T extends HTMLElement = HTMLElement> = ReturnType<typeof useElementRef<T>>;
