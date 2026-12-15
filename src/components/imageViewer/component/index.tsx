import { FC, useCallback, useEffect, useState } from "react";

import { getClassName } from "@bodynarf/utils";

import { getClickableElementProps, mapDataAttributes } from "@bbr/utils";
import { useOverlay } from "@bbr/hooks";
import Icon from "@bbr/components/icon";

import "../../../styles/tokens.scss";
import "./style.scss";

import { ImageViewerProps } from "..";

/**
 * Index of the image to show. `initialIndex` can point outside the list, and the list can grow shorter
 * while the viewer is open
 */
const fitIndex = (index: number, length: number): number => Math.min(Math.max(index, 0), length - 1);

/** Lightbox-style image viewer with gallery navigation */
const ImageViewer: FC<ImageViewerProps> = ({
    images,
    initialIndex = 0,
    visible,
    onClose,
    closeLabel = "Close",
    previousLabel = "Previous image",
    nextLabel = "Next image",
    ariaLabel = "Image viewer",

    className, title, data,
}) => {
    const isOpen = visible && images.length > 0;

    const [currentIndex, setCurrentIndex] = useState(initialIndex);

    const prev = useCallback(() => {
        setCurrentIndex(i => (fitIndex(i, images.length) - 1 + images.length) % images.length);
    }, [images.length]);

    const next = useCallback(() => {
        setCurrentIndex(i => (fitIndex(i, images.length) + 1) % images.length);
    }, [images.length]);

    // The keys reach the handler only while the viewer is the top layer
    const handleKeyDown = useCallback((event: KeyboardEvent) => {
        if (event.key === "Escape") {
            onClose();
        } else if (event.key === "ArrowLeft" && images.length > 1) {
            prev();
        } else if (event.key === "ArrowRight" && images.length > 1) {
            next();
        }
    }, [images.length, prev, next, onClose]);

    const { overlayRef, renderPortal } = useOverlay<HTMLDivElement>({
        open: isOpen,
        lockScroll: true,
        trapFocus: true,
        initialFocus: "container",
        onKeyDown: handleKeyDown,
    });

    // Reset to initialIndex each time the viewer opens
    useEffect(() => {
        if (visible) {
            setCurrentIndex(initialIndex);
        }
    }, [visible, initialIndex]);

    if (!isOpen) {
        return null;
    }

    const index = fitIndex(currentIndex, images.length);
    const image = images[index];
    const dataAttributes = mapDataAttributes(data);

    const hasMultiple = images.length > 1;

    const elClassName = getClassName([
        "bbr-image-viewer",
        "modal",
        "is-active",
        className,
    ]);

    const { role, tabIndex, onKeyDown } = getClickableElementProps<HTMLDivElement>();

    return renderPortal(
        <div
            {...dataAttributes}

            title={title}
            className={elClassName}
        >
            <div
                role={role}
                tabIndex={tabIndex}
                onKeyDown={onKeyDown}

                onClick={onClose}
                aria-label={closeLabel}
                className="modal-background"
            />

            <div
                ref={overlayRef}

                tabIndex={-1}
                role="dialog"
                aria-modal="true"

                aria-label={ariaLabel}

                className="bbr-image-viewer__content"
            >
                {/* Close */}
                <button
                    type="button"
                    onClick={onClose}
                    aria-label={closeLabel}
                    className="bbr-image-viewer__close modal-close is-large"
                />

                {/* Prev */}
                {hasMultiple ? (
                    <button
                        type="button"
                        onClick={prev}
                        aria-label={previousLabel}
                        className="bbr-image-viewer__nav bbr-image-viewer__nav--prev"
                    >
                        <Icon name="chevron-left" />
                    </button>
                ) : null}

                {/* Image */}
                <figure className="bbr-image-viewer__figure">
                    <img
                        src={image.src}
                        draggable={false}
                        alt={image.alt ?? ""}
                        className="bbr-image-viewer__img"
                    />
                    {image.caption ? (
                        <figcaption className="bbr-image-viewer__caption">
                            {image.caption}
                        </figcaption>
                    ) : null}
                </figure>

                {/* Next */}
                {hasMultiple ? (
                    <button
                        type="button"
                        onClick={next}
                        aria-label={nextLabel}
                        className="bbr-image-viewer__nav bbr-image-viewer__nav--next"
                    >
                        <Icon name="chevron-right" />
                    </button>
                ) : null}

                {/* Counter */}
                {hasMultiple ? (
                    <div
                        aria-live="polite"
                        className="bbr-image-viewer__counter"
                    >
                        {`${index + 1} / ${images.length}`}
                    </div>
                ) : null}
            </div>
        </div>
    );
};

export default ImageViewer;
