// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import Carousel from "../index";
import { CarouselEffect, type CarouselItem, type CarouselProps } from "../types";

const items: Array<CarouselItem> = [
    { key: "first", children: <p>First slide</p> },
    { key: "second", children: <p>Second slide</p> },
    { key: "third", children: <p>Third slide</p> }
];

/** Three slides with the slide effect; nothing in jsdom animates, so every click comes before the end of a transition */
const slides = ({ loop = true, onChange }: Partial<CarouselProps> = {}): ReactElement => (
    <Carousel loop={loop} items={items} onChange={onChange} effect={CarouselEffect.Slide} />
);

const nextArrow = (): HTMLElement => screen.getByRole("button", { name: "Next slide" });

const prevArrow = (): HTMLElement => screen.getByRole("button", { name: "Previous slide" });

const dot = (slide: number): HTMLElement => screen.getByRole("button", { name: `Go to slide ${slide}` });

/** The numbers of the slides whose dot is marked as the current one */
const currentDots = (): Array<number> => [1, 2, 3].filter((slide) => dot(slide).getAttribute("aria-current") === "true");

/** The position of the track in slides: the offset of `translateX` in percent, divided by the width of a slide */
const trackPosition = (container: HTMLElement): number => {
    const track = container.querySelector<HTMLElement>(".bbr-carousel__track") as HTMLElement;

    return Number(/translateX\(-(\d+)%\)/.exec(track.style.transform)?.[1]) / 100;
};

const report = (onChange: ReturnType<typeof vi.fn<(index: number) => void>>): Array<number> => onChange.mock.calls.map(([index]) => index);

afterEach(cleanup);

describe("Carousel (interaction)", () => {
    it("with the slide effect and loop goes on through the clones under fast clicks of Next: the reports, the dots and the track follow the slides", async () => {
        const onChange = vi.fn<(index: number) => void>();
        const user = userEvent.setup();

        const { container } = render(slides({ onChange }));

        expect(currentDots()).toEqual([1]);
        expect(trackPosition(container)).toBe(1);

        for (let click = 0; click < 5; click++) {
            await user.click(nextArrow());
        }

        expect(report(onChange)).toEqual([1, 2, 0, 1, 2]);
        expect(currentDots()).toEqual([3]);
        expect(trackPosition(container)).toBe(3);
    });

    it("with the slide effect and loop goes back through the clone under fast clicks of Previous", async () => {
        const onChange = vi.fn<(index: number) => void>();
        const user = userEvent.setup();

        const { container } = render(slides({ onChange }));

        await user.click(prevArrow());
        await user.click(prevArrow());
        await user.click(prevArrow());

        expect(report(onChange)).toEqual([2, 1, 0]);
        expect(currentDots()).toEqual([1]);
        expect(trackPosition(container)).toBe(1);
    });

    it("with the slide effect and loop lands on a real slide after opposite clicks that come faster than a transition", async () => {
        const onChange = vi.fn<(index: number) => void>();
        const user = userEvent.setup();

        const { container } = render(slides({ onChange }));

        await user.click(nextArrow());
        await user.click(nextArrow());
        await user.click(prevArrow());
        await user.click(prevArrow());
        await user.click(prevArrow());
        await user.click(prevArrow());

        expect(report(onChange)).toEqual([1, 2, 1, 0, 2, 1]);
        expect(currentDots()).toEqual([2]);
        expect(trackPosition(container)).toBe(2);
    });

    it("takes the track to the slide of a clicked dot and reports it", async () => {
        const onChange = vi.fn<(index: number) => void>();
        const user = userEvent.setup();

        const { container } = render(slides({ onChange }));

        await user.click(dot(3));

        expect(report(onChange)).toEqual([2]);
        expect(currentDots()).toEqual([3]);
        expect(trackPosition(container)).toBe(3);
    });
});

it("resets the track to a real slide when looping changes or slides disappear", async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(slides({ loop: false }));
    await user.click(dot(3));
    rerender(slides());
    expect(trackPosition(container)).toBe(3);
    rerender(<Carousel effect={CarouselEffect.Slide} items={items.slice(0, 2)} />);
    expect(trackPosition(container)).toBe(2);
    expect(dot(2).getAttribute("aria-current")).toBe("true");
});

it("keeps the track on the controlled slide if the parent declines navigation", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(<Carousel activeIndex={0} effect={CarouselEffect.Slide} items={items} onChange={onChange} />);
    await user.click(nextArrow());
    await user.click(dot(3));
    expect(onChange.mock.calls).toEqual([[1], [2]]);
    expect(trackPosition(container)).toBe(1);
    expect(currentDots()).toEqual([1]);
});
