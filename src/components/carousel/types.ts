import type { ReactNode } from "react";

import type { BaseElementProps } from "@bbr/types";

/** Transition effect applied when switching between slides */
export enum CarouselEffect {
    /** Fade in/out (default) */
    Fade = "fade",

    /** Slide content horizontally */
    Slide = "slide"
}

/** A single slide in the carousel */
export type CarouselItem = {
    /** Unique key */
    key: string;

    /** Slide content */
    children: ReactNode;
};

/** Carousel component props */
export type CarouselProps = BaseElementProps & {
    /** Slides to display */
    items: CarouselItem[];

    /**
     * Auto-advance slides.
     * With `pauseOnHover`, `pauseOnFocus` or `showPauseButton` the auto-play can be paused
     * @default false
     */
    autoPlay?: boolean;

    /**
     * Pause the auto-play while the pointer is over the carousel.
     * Works only with `autoPlay`
     * @default false
     */
    pauseOnHover?: boolean;

    /**
     * Pause the auto-play while the carousel or a control inside it has the focus.
     * Works only with `autoPlay`
     * @default false
     */
    pauseOnFocus?: boolean;

    /**
     * Show the button that pauses the auto-play and resumes it.
     * Works only with `autoPlay`
     * @default false
     */
    showPauseButton?: boolean;

    /**
     * Accessible label of the pause button while the auto-play is running.
     * Works only with `showPauseButton`
     * @default "Pause slides"
     */
    pauseLabel?: string;

    /**
     * Accessible label of the pause button while the auto-play is paused.
     * Works only with `showPauseButton`
     * @default "Resume slides"
     */
    resumeLabel?: string;

    /**
     * Auto-play interval in milliseconds.
     * @default 3000
     */
    interval?: number;

    /**
     * Show navigation dots.
     * @default true
     */
    showDots?: boolean;

    /**
     * Show previous/next arrows.
     * @default true
     */
    showArrows?: boolean;

    /**
     * Loop around when reaching first/last slide.
     * @default true
     */
    loop?: boolean;

    /**
     * Controlled active slide index.
     * When set the component becomes fully controlled.
     */
    activeIndex?: number;

    /**
     * Transition effect when switching slides.
     * @default CarouselEffect.Fade
     */
    effect?: CarouselEffect;

    /**
     * Accessible label for the "previous slide" arrow button.
     * @default "Previous slide"
     */
    prevSlideLabel?: string;

    /**
     * Accessible label for the "next slide" arrow button.
     * @default "Next slide"
     */
    nextSlideLabel?: string;

    /**
     * Template for the "go to slide" dot button label.
     * Must contain `{0}` which is replaced with the 1-based slide number.
     * @default "Go to slide {0}"
     */
    goToSlideLabel?: string;

    /**
     * Called with the index of the slide that was picked: by a dot (the dot of the current slide included),
     * by an arrow or by auto-play moving on to the next slide. In the controlled mode (`activeIndex` is set)
     * the parent receives the index here and passes it back. A change of `activeIndex` itself is not
     * reported, and neither is the mount
     */
    onChange?: (index: number) => void;
};
