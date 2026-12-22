// @vitest-environment jsdom
import { createRef, type FC, type Ref, StrictMode } from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { useMergeRefs } from "./useMergeRefs";

afterEach(cleanup);

const Field: FC<{ targets: Ref<HTMLInputElement>[] }> = ({ targets }) => {
    const merged = useMergeRefs(targets);
    return <input ref={merged} />;
};

it("updates only changed refs and cleans each attachment once in StrictMode", () => {
    const original = createRef<HTMLInputElement>();
    const replacement = createRef<HTMLInputElement>();
    const detach = vi.fn();
    const callback = vi.fn(() => detach);
    const keep = vi.fn();
    const field = (...targets: Ref<HTMLInputElement>[]) => (
        <StrictMode>
            <Field targets={targets} />
        </StrictMode>
    );
    const { rerender, unmount } = render(field(original, keep));
    const input = original.current;
    expect(input).toBeInstanceOf(HTMLInputElement);
    keep.mockClear();

    rerender(field(replacement, keep, callback));
    expect(original.current).toBeNull();
    expect(replacement.current).toBe(input);
    expect(callback).toHaveBeenCalledWith(input);
    rerender(field(replacement, keep, callback));
    expect(callback).toHaveBeenCalledTimes(1);
    expect(keep).not.toHaveBeenCalled();
    rerender(field(keep, replacement));
    expect(detach).toHaveBeenCalledTimes(1);
    unmount();
    expect(keep).toHaveBeenCalledWith(null);
    expect(replacement.current).toBeNull();
    expect(detach).toHaveBeenCalledTimes(1);
});
