import { type FC, type FocusEvent, type TransitionEvent, useCallback, useMemo, useRef, useState } from "react";

import { getClassName } from "@bodynarf/utils";

import { getInertAttributes, mapDataAttributes } from "@bbr/utils";
import { useInterval, useIsomorphicLayoutEffect } from "@bbr/hooks";
import Icon from "@bbr/components/icon";

import "../../../styles/tokens.scss";
import "./style.scss";

import { type CarouselProps, CarouselEffect } from "../types";
import { getSettledTrackIndex, isTrackTransitionEnd } from "../utils";

/** Current shift of the track, in slides. `undefined` when the track is not rendered or the shift is not reported (jsdom) */
const getTrackShift = (track: HTMLDivElement | null): number | undefined => {
    if (track === null) {
        return undefined;
    }

    const translate = /^matrix\([^,]+,[^,]+,[^,]+,[^,]+,\s*([^,]+)/.exec(getComputedStyle(track).transform)?.[1];
    const { width } = track.getBoundingClientRect();

    if (translate === undefined || width === 0) {
        return undefined;
    }

    return -Number(translate) / width;
};

/** Slides carousel with optional auto-play, dots, and arrow navigation */
const Carousel: FC<CarouselProps> = ({
    items,
    autoPlay = false,
    interval = 3000,
    showDots = true,
    showArrows = true,
    loop = true,
    effect = CarouselEffect.Fade,
    activeIndex,
    onChange,
    prevSlideLabel = "Previous slide",
    nextSlideLabel = "Next slide",
    goToSlideLabel = "Go to slide {0}",
    pauseOnHover = false,
    pauseOnFocus = false,
    showPauseButton = false,
    pauseLabel = "Pause slides",
    resumeLabel = "Resume slides",

    className,
    title,
    data
}) => {
    const count = items.length;
    const lastIndex = Math.max(0, count - 1);
    const controlledIndex = activeIndex === undefined ? undefined : Math.min(lastIndex, Math.max(0, Math.trunc(activeIndex) || 0));

    const isControlled = controlledIndex !== undefined;

    // slide + loop: render [cloneLast, ...items, cloneFirst] and move the track
    // by a visual index that can temporarily land on a clone position.
    // After the transition ends we snap back to the real counterpart without animation.
    const isSlideLoop = effect === CarouselEffect.Slide && loop;

    const [internalIndex, setInternalIndex] = useState(0);
    const currentIndex = useMemo(() => controlledIndex ?? Math.min(internalIndex, lastIndex), [controlledIndex, internalIndex, lastIndex]);
    const [trackLayout, setTrackLayout] = useState({ count, isSlideLoop });
    // target position in the extended array (1-based for real slides)
    const [trackIndex, setTrackIndex] = useState(() => (controlledIndex ?? 0) + 1);
    const [skipTransition, setSkipTransition] = useState(false);
    // where to go from the real slide that has the same view as the clone; 0 — nowhere
    const [pendingTrackIndex, setPendingTrackIndex] = useState(0);
    const trackRef = useRef<HTMLDivElement>(null);

    const [isHovered, setIsHovered] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    const [isPausedByButton, setIsPausedByButton] = useState(false);
    // The controlled index that the track position corresponds to
    const [prevControlledIndex, setPrevControlledIndex] = useState(controlledIndex);

    const goTo = useCallback(
        (index: number) => {
            const next = loop ? ((index % count) + count) % count : Math.max(0, Math.min(index, count - 1));

            if (isSlideLoop && !isControlled && next !== internalIndex) {
                setSkipTransition(false);
                setTrackIndex(next + 1);
            }

            if (!isControlled) {
                setInternalIndex(next);
            }

            onChange?.(next);
        },
        [loop, count, isControlled, isSlideLoop, internalIndex, onChange]
    );

    /** Moves the track one slide aside. A track that has reached the clone continues from the real slide that shows the same */
    const moveTrack = useCallback(
        (direction: number) => {
            const isOnClone = direction > 0 ? trackIndex >= count + 1 : trackIndex <= 0;

            if (isOnClone) {
                const target = direction > 0 ? 2 : count - 1;
                // jsdom reports no shift: there the track is taken as being on the clone
                const shift = getTrackShift(trackRef.current) ?? trackIndex;
                // the shift is read from the computed style with a rounding error, so the track counts as having reached the clone a bit earlier
                const isAtClone = direction > 0 ? shift >= count - 0.01 : shift <= 1.01;

                if (!isAtClone) {
                    // still crossing the slides after a series of clicks: its view has no counterpart, so it goes straight on
                    setSkipTransition(false);
                    setTrackIndex(target);

                    return;
                }

                setSkipTransition(true);
                // kept inside the list: a negative offset would make the transform invalid
                setTrackIndex(Math.min(Math.max(shift - direction * count, 0), count + 1));
                setPendingTrackIndex(target);

                return;
            }

            setSkipTransition(false);
            setTrackIndex(trackIndex + direction);
        },
        [trackIndex, count]
    );

    // A layout effect: the browser takes each position in the same task as the click, so a following click never sees the track between two
    useIsomorphicLayoutEffect(() => {
        if (pendingTrackIndex !== 0) {
            // the browser must take the unanimated position, otherwise the move starts from the clone
            void trackRef.current?.getBoundingClientRect();

            setSkipTransition(false);
            setTrackIndex(pendingTrackIndex);
            setPendingTrackIndex(0);

            return;
        }

        // A track that is already on the clone gets no transition event (two opposite clicks within a frame or a transition disabled by styles),
        // so it is put on the real slide at once. The starting position of a move from the clone is no such case: the track may still be
        // on the previous slide, and that position then equals the clone index
        const isOnClone = trackIndex === 0 || trackIndex === count + 1;
        // undefined in jsdom: the shift is not reported there
        const shift = isOnClone ? getTrackShift(trackRef.current) : undefined;

        if (shift === undefined || Math.abs(shift - trackIndex) > 0.01) {
            return;
        }

        setSkipTransition(true);
        setTrackIndex(trackIndex === 0 ? count : 1);
    }, [trackIndex, count, pendingTrackIndex]);

    const prev = useCallback(() => {
        if (isSlideLoop) {
            const next = (currentIndex - 1 + count) % count;

            if (!isControlled) {
                moveTrack(-1);
                setInternalIndex(next);
            }

            onChange?.(next);
        } else {
            goTo(currentIndex - 1);
        }
    }, [isSlideLoop, currentIndex, isControlled, count, goTo, onChange, moveTrack]);

    const next = useCallback(() => {
        if (isSlideLoop) {
            const n = (currentIndex + 1) % count;

            if (!isControlled) {
                moveTrack(1);
                setInternalIndex(n);
            }

            onChange?.(n);
        } else {
            goTo(currentIndex + 1);
        }
    }, [isSlideLoop, currentIndex, isControlled, count, goTo, onChange, moveTrack]);

    // After slide animation ends, snap from clone position to the real counterpart
    const handleTransitionEnd = useCallback(
        (event: TransitionEvent<HTMLDivElement>) => {
            if (!isSlideLoop || !isTrackTransitionEnd(event)) {
                return;
            }

            const settledIndex = getSettledTrackIndex(trackIndex, count);

            if (settledIndex === trackIndex) {
                return;
            }

            setSkipTransition(true);
            setTrackIndex(settledIndex);
        },
        [isSlideLoop, trackIndex, count]
    );

    const onMouseEnter = useCallback(() => setIsHovered(true), []);
    const onMouseLeave = useCallback(() => setIsHovered(false), []);

    // The focus stays in the carousel while it moves between its controls
    const onFocus = useCallback(() => setIsFocused(true), []);
    const onBlur = useCallback((event: FocusEvent<HTMLDivElement>) => {
        setIsFocused(event.currentTarget.contains(event.relatedTarget));
    }, []);

    const onPlaybackClick = useCallback(() => setIsPausedByButton((paused) => !paused), []);

    const isAutoPlayPaused = useMemo(
        () => (pauseOnHover && isHovered) || (pauseOnFocus && isFocused) || isPausedByButton,
        [pauseOnHover, isHovered, pauseOnFocus, isFocused, isPausedByButton]
    );

    useInterval(next, autoPlay && count > 1 && (loop || currentIndex < lastIndex) && !isAutoPlayPaused ? interval : null);

    // A clone position belongs to one track layout only.
    if (trackLayout.count !== count || trackLayout.isSlideLoop !== isSlideLoop) {
        setTrackLayout({ count, isSlideLoop });
        setInternalIndex(Math.min(internalIndex, lastIndex));
        setPrevControlledIndex(controlledIndex);
        setTrackIndex(currentIndex + 1);
        setPendingTrackIndex(0);
        setSkipTransition(true);
    } else if (isSlideLoop && isControlled && controlledIndex !== prevControlledIndex) {
        setPrevControlledIndex(controlledIndex);

        const prev = prevControlledIndex ?? 0;
        const curr = controlledIndex;

        setSkipTransition(false);

        if (prev === count - 1 && curr === 0) {
            // wrap forward: animate through cloneFirst then snap to real first
            setTrackIndex(count + 1);
        } else if (prev === 0 && curr === count - 1) {
            // wrap backward: animate through cloneLast then snap to real last
            setTrackIndex(0);
        } else {
            setTrackIndex(curr + 1);
        }
    }

    const dataAttributes = mapDataAttributes(data);

    const elClassName = getClassName(["bbr-carousel", `bbr-carousel--${effect}`, className]);

    let trackStyle: Record<string, string> | undefined;

    if (effect === CarouselEffect.Slide) {
        const offset = isSlideLoop ? trackIndex : currentIndex;
        trackStyle = {
            transform: `translateX(-${offset * 100}%)`
        };

        if (skipTransition) {
            trackStyle["transition"] = "none";
        }
    }

    if (count === 0) {
        return null;
    }

    // Extended slide list for slide+loop: [cloneLast, ...items, cloneFirst]. The list is not empty here: an empty one renders nothing
    const firstItem = items[0]!;
    const lastItem = items[count - 1]!;

    const slideItems = isSlideLoop
        ? [
              { key: `${lastItem.key}--clone-end`, children: lastItem.children },
              ...items,
              { key: `${firstItem.key}--clone-start`, children: firstItem.children }
          ]
        : items;
    // position of the slide on the screen in that list: in slide+loop it is the track position, clones included
    const visibleSlideIndex = isSlideLoop ? trackIndex : currentIndex;

    return (
        <div
            {...dataAttributes}

            title={title}
            onBlur={onBlur}
            onFocus={onFocus}
            className={elClassName}
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
        >
            {/* Slides */}
            <div
                ref={trackRef}

                style={trackStyle}
                className="bbr-carousel__track"
                onTransitionEnd={handleTransitionEnd}
            >
                {slideItems.map((item, i) => (
                    <div
                        key={item.key}

                        {...getInertAttributes(i !== visibleSlideIndex)}

                        aria-hidden={isSlideLoop ? false : i !== currentIndex}
                        className={getClassName([
                            "bbr-carousel__slide",
                            !isSlideLoop && i === currentIndex ? "bbr-carousel__slide--active" : ""
                        ])}
                    >
                        {item.children}
                    </div>
                ))}
            </div>

            {/* Arrows */}
            {showArrows && count > 1 ? (
                <>
                    <button
                        type="button"
                        onClick={prev}
                        aria-label={prevSlideLabel}
                        disabled={!loop && currentIndex === 0}
                        className="bbr-carousel__arrow bbr-carousel__arrow--prev"
                    >
                        <Icon name="chevron-left" />
                    </button>
                    <button
                        type="button"
                        onClick={next}
                        aria-label={nextSlideLabel}
                        disabled={!loop && currentIndex === count - 1}
                        className="bbr-carousel__arrow bbr-carousel__arrow--next"
                    >
                        <Icon name="chevron-right" />
                    </button>
                </>
            ) : null}

            {/* Pause / resume of the auto-play */}
            {showPauseButton && autoPlay && count > 1 ? (
                <button
                    type="button"
                    onClick={onPlaybackClick}
                    aria-pressed={isPausedByButton}
                    className="bbr-carousel__playback"
                    aria-label={isPausedByButton ? resumeLabel : pauseLabel}
                >
                    <Icon name={isPausedByButton ? "play-fill" : "pause-fill"} />
                </button>
            ) : null}

            {/* Dots */}
            {showDots && count > 1 ? (
                <div className="bbr-carousel__dots">
                    {items.map((item, i) => (
                        <button
                            key={item.key}

                            type="button"
                            onClick={() => goTo(i)}
                            aria-current={i === currentIndex ? "true" : undefined}
                            aria-label={goToSlideLabel.replace("{0}", String(i + 1))}
                            className={getClassName(["bbr-carousel__dot", i === currentIndex ? "bbr-carousel__dot--active" : ""])}
                        />
                    ))}
                </div>
            ) : null}
        </div>
    );
};

export default Carousel;
