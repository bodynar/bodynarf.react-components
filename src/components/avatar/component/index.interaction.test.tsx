// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { type ReactElement } from "react";
import { afterEach, describe, expect, it } from "vitest";

import Avatar from "./index";

const avatar = (src: string): ReactElement => <Avatar src={src} alt="Jane Doe" initials="JD" />;

afterEach(cleanup);

describe("Avatar (interaction)", () => {
    it("replaces the image that failed to load with the initials", () => {
        render(avatar("/broken.jpg"));

        // jsdom loads nothing: the failure of the image reaches it as an error event
        fireEvent.error(screen.getByRole("img", { name: "Jane Doe" }));

        expect(screen.queryByRole("img")).toBeNull();
        expect(screen.getByText("JD")).toBeDefined();
    });

    it("loads the image again when src changes after a failed load", () => {
        const { rerender } = render(avatar("/broken.jpg"));

        fireEvent.error(screen.getByRole("img", { name: "Jane Doe" }));
        expect(screen.queryByRole("img")).toBeNull();

        rerender(avatar("/fixed.jpg"));

        expect(screen.getByRole("img", { name: "Jane Doe" }).getAttribute("src")).toBe("/fixed.jpg");
        expect(screen.queryByText("JD")).toBeNull();
    });

    it("keeps the initials while the failed src is given again", () => {
        const { rerender } = render(avatar("/broken.jpg"));

        fireEvent.error(screen.getByRole("img", { name: "Jane Doe" }));

        rerender(avatar("/broken.jpg"));

        expect(screen.queryByRole("img")).toBeNull();
        expect(screen.getByText("JD")).toBeDefined();
    });
});
