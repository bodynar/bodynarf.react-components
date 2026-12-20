import { describe, expect, it, vi } from "vitest";

import { useFocus } from "./useFocus";

type Setup = () => void | (() => void);
type Effect = { setup: Setup; cleanup?: () => void };

// The project has no DOM renderer, so the hook runs on a copy of the order React calls its parts in:
// a render moves a cursor over the cells of the component, the ref and the effects are called from the tests
const react = vi.hoisted(() => {
    const createRuntime = () => {
        type Cell = { value: unknown; deps: ReadonlyArray<unknown> };

        const cells: Array<Cell> = [];
        const effects: Array<Effect> = [];
        const queued: Array<Effect> = [];
        let cursor = 0;

        const memo = (deps: ReadonlyArray<unknown>, createValue: () => unknown): unknown => {
            const index = cursor++;
            const current = cells[index];

            if (current === undefined || deps.length !== current.deps.length || deps.some((dep, i) => !Object.is(dep, current.deps[i]))) {
                cells[index] = { value: createValue(), deps };
            }

            return cells[index].value;
        };

        return {
            begin: (): void => {
                cursor = 0;
            },
            hooks: {
                useState: (initial: unknown): [unknown, (next: unknown) => void] => {
                    const state = memo([], (): unknown => {
                        let value = typeof initial === "function" ? (initial as () => unknown)() : initial;

                        return {
                            get value(): unknown {
                                return value;
                            },
                            set: (next: unknown): void => {
                                value = typeof next === "function" ? (next as (current: unknown) => unknown)(value) : next;
                            }
                        };
                    }) as { value: unknown; set: (next: unknown) => void };

                    return [state.value, state.set];
                },
                useRef: (initial: unknown): { current: unknown } => memo([], () => ({ current: initial })) as { current: unknown },
                useCallback: (callback: unknown, deps: ReadonlyArray<unknown>): unknown => memo(deps, () => callback),
                useEffect: (setup: Setup, deps?: ReadonlyArray<unknown>): void => {
                    memo(deps ?? [], () => {
                        queued.push({ setup });
                    });
                }
            },
            // The effects scheduled by the last render are set up
            flushPassiveEffects: (): void => {
                for (const effect of queued.splice(0)) {
                    effect.cleanup = effect.setup() ?? undefined;
                    effects.push(effect);
                }
            },
            // React 18 in development does it to a new component in StrictMode: the cleanups run and the
            // setups run again, while the ref is not called another time
            simulateStrictMode: (): void => {
                for (const effect of effects) {
                    effect.cleanup?.();
                    effect.cleanup = effect.setup() ?? undefined;
                }
            }
        };
    };

    let runtime = createRuntime();

    return {
        mount: (): void => {
            runtime = createRuntime();
        },
        render: (component: () => [unknown, boolean]): [unknown, boolean] => {
            runtime.begin();

            return component();
        },
        flushPassiveEffects: (): void => runtime.flushPassiveEffects(),
        simulateStrictMode: (): void => runtime.simulateStrictMode(),
        hooks: {
            useState: (initial: unknown): [unknown, (next: unknown) => void] => runtime.hooks.useState(initial),
            useRef: (initial: unknown): { current: unknown } => runtime.hooks.useRef(initial),
            useCallback: (callback: unknown, deps: ReadonlyArray<unknown>): unknown => runtime.hooks.useCallback(callback, deps),
            useEffect: (setup: Setup, deps?: ReadonlyArray<unknown>): void => runtime.hooks.useEffect(setup, deps)
        }
    };
});

vi.mock("react", () => react.hooks);

const Probe = (): [unknown, boolean] => useFocus<HTMLElement>();

const render = (): [unknown, boolean] => react.render(Probe);

const attach = (ref: unknown, element: EventTarget | null): void => {
    (ref as (element: HTMLElement | null) => void)(element as HTMLElement | null);
};

describe("useFocus", () => {
    it("follows the focus of its element after the simulated remount of StrictMode", () => {
        react.mount();
        const element = new EventTarget();
        const [ref] = render();

        attach(ref, element);
        react.flushPassiveEffects();
        react.simulateStrictMode();

        element.dispatchEvent(new Event("focus"));
        expect(render()[1]).toBe(true);

        element.dispatchEvent(new Event("blur"));
        expect(render()[1]).toBe(false);
    });

    it("stops listening when React takes the element away", () => {
        react.mount();
        const element = new EventTarget();
        const [ref] = render();

        attach(ref, element);
        attach(ref, null);

        element.dispatchEvent(new Event("focus"));
        expect(render()[1]).toBe(false);
    });

    it("forgets the focus of an element that is taken away while it is focused", () => {
        react.mount();
        const element = new EventTarget();
        const [ref] = render();

        attach(ref, element);
        element.dispatchEvent(new Event("focus"));
        expect(render()[1]).toBe(true);

        attach(ref, null);
        expect(render()[1]).toBe(false);
    });

    it("moves to a replaced element", () => {
        react.mount();
        const first = new EventTarget();
        const second = new EventTarget();
        const [ref] = render();

        attach(ref, first);
        attach(ref, second);

        first.dispatchEvent(new Event("focus"));
        expect(render()[1]).toBe(false);

        second.dispatchEvent(new Event("focus"));
        expect(render()[1]).toBe(true);
    });
});
