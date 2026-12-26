import type { BaseElementProps } from "@bbr/types";

/** A single image entry in the gallery */
export type ImageViewerImage = {
    /** Image URL */
    src: string;

    /** Alt text for accessibility */
    alt?: string;

    /** Optional caption displayed below the image */
    caption?: string;
};

/** ImageViewer component props */
export type ImageViewerProps = BaseElementProps & {
    /**
     * List of images.
     * When a single image is passed, navigation arrows are hidden;
     * with several images ArrowLeft and ArrowRight switch them from the keyboard
     */
    images: ImageViewerImage[];

    /**
     * Whether the viewer is open.
     */
    visible: boolean;

    /**
     * Index of the initially visible image. An index outside the list shows the nearest image: the first
     * or the last one
     * @default 0
     */
    initialIndex?: number;

    /**
     * Accessible label of the close (×) button.
     * Also the accessible name of the backdrop, which closes the viewer.
     * @default "Close"
     */
    closeLabel?: string;

    /**
     * Accessible label of the "previous image" arrow button.
     * Works only when there are several images.
     * @default "Previous image"
     */
    previousLabel?: string;

    /**
     * Accessible label of the "next image" arrow button.
     * Works only when there are several images.
     * @default "Next image"
     */
    nextLabel?: string;

    /**
     * Accessible name of the viewer.
     * @default "Image viewer"
     */
    ariaLabel?: string;

    /**
     * Called when the viewer is closed: by the close (×) button, by the backdrop click
     * or by the Escape key. The key closes only the top layer: a menu or a dialog opened
     * from the viewer takes it first.
     */
    onClose: () => void;
};
