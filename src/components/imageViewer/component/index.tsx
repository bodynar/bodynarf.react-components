import { FC, useCallback, useEffect, useState } from "react";

import { getClassName } from "@bodynarf/utils";

import { mapDataAttributes } from "@bbr/utils";
import { useEventListener } from "@bbr/hooks";
import Icon from "@bbr/components/icon";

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

    className, title, data,
}) => {
    const [currentIndex, setCurrentIndex] = useState(initialIndex);

    const prev = useCallback(() => {
        setCurrentIndex(i => (fitIndex(i, images.length) - 1 + images.length) % images.length);
    }, [images.length]);

    const next = useCallback(() => {
        setCurrentIndex(i => (fitIndex(i, images.length) + 1) % images.length);
    }, [images.length]);

    const onKeyDown = useCallback((e: globalThis.KeyboardEvent) => {
        if (!visible) {
            return;
        }

        if (e.key === "Escape") {
            onClose();
        }
        else if (e.key === "ArrowLeft" && images.length > 1) {
            prev();
        }
        else if (e.key === "ArrowRight" && images.length > 1) {
            next();
        }
    }, [visible, images.length, prev, next, onClose]);

    useEventListener("keydown", onKeyDown, document);

    // Reset to initialIndex each time the viewer opens
    useEffect(() => {
        if (visible) {
            setCurrentIndex(initialIndex);
        }
    }, [visible, initialIndex]);

    const hasMultiple = images.length > 1;

    if (!visible || images.length === 0) {
        return null;
    }

    const index = fitIndex(currentIndex, images.length);
    const image = images[index];
    const dataAttributes = mapDataAttributes(data);

    const elClassName = getClassName([
        "bbr-image-viewer",
        "modal",
        "is-active",
        className,
    ]);

    return (
        <div
            {...dataAttributes}

            title={title}
            className={elClassName}
        >
            <div
                onClick={onClose}
                className="modal-background"
            />

            <div className="bbr-image-viewer__content">
                {/* Close */}
                <button
                    type="button"
                    onClick={onClose}
                    className="bbr-image-viewer__close modal-close is-large"
                />

                {/* Prev */}
                {hasMultiple ? (
                    <button
                        type="button"
                        onClick={prev}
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
                        className="bbr-image-viewer__nav bbr-image-viewer__nav--next"
                    >
                        <Icon name="chevron-right" />
                    </button>
                ) : null}

                {/* Counter */}
                {hasMultiple ? (
                    <div className="bbr-image-viewer__counter">
                        {index + 1}
                        {' '}
                        /
                        {' '}
                        {images.length}
                    </div>
                ) : null}
            </div>
        </div>
    );
};

export default ImageViewer;
