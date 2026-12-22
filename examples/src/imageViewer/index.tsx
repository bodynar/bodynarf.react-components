import { FC, useRef, useState } from "react";

import ImageViewer from "@bodynarf/react.components/components/imageViewer";

const GALLERY = [
    {
        src: "https://picsum.photos/seed/bbr1/800/500",
        alt: "Nature landscape",
        caption: "A beautiful nature landscape"
    },
    {
        src: "https://picsum.photos/seed/bbr2/800/500",
        alt: "City at night",
        caption: "City lights at night"
    },
    {
        src: "https://picsum.photos/seed/bbr3/800/500",
        alt: "Mountain view",
        caption: "Majestic mountain scenery"
    }
];

const ImageViewerExamples: FC = () => {
    const [singleOpen, setSingleOpen] = useState(false);
    const [galleryOpen, setGalleryOpen] = useState(false);
    const [initIndex, setInitIndex] = useState(0);
    const [gallery, setGallery] = useState(GALLERY);
    const shrinkTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

    const closeGallery = () => {
        clearTimeout(shrinkTimer.current);
        setGalleryOpen(false);
        setGallery(GALLERY);
    };

    // The third image is gone while the viewer shows it
    const openShrinkingGallery = () => {
        setInitIndex(2);
        setGalleryOpen(true);
        shrinkTimer.current = setTimeout(() => setGallery(GALLERY.slice(0, 2)), 1500);
    };

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">ImageViewer</h1>

                <p className="block help">
                    The viewer is rendered at the end of <code>body</code>: the page behind it does not scroll, <kbd>Tab</kbd> stays inside
                    and after the viewer closes the focus returns to the element that opened it. <kbd>←</kbd> and <kbd>→</kbd> switch the
                    images, <kbd>Escape</kbd> closes the viewer. The close and arrow buttons and the viewer itself are named for screen
                    readers by <code>closeLabel</code>, <code>previousLabel</code>, <code>nextLabel</code> and <code>ariaLabel</code>.
                </p>

                {/* Single image */}
                <div className="box">
                    <p className="subtitle is-5">Single image</p>
                    <p className="help mb-4">Navigation arrows are hidden when only one image is provided.</p>
                    <button type="button" className="button is-primary is-light" onClick={() => setSingleOpen(true)}>
                        Open single image
                    </button>
                    <ImageViewer images={[GALLERY[0]]} visible={singleOpen} onClose={() => setSingleOpen(false)} />
                </div>

                {/* Gallery */}
                <div className="box">
                    <p className="subtitle is-5">Gallery (3 images)</p>
                    <p className="help mb-4">
                        Click a thumbnail to open the viewer at that image — or reach it by <kbd>Tab</kbd> and press <kbd>Enter</kbd>. After
                        the viewer closes the focus returns to the thumbnail.
                    </p>
                    <div className="is-flex" style={{ gap: "0.75rem", flexWrap: "wrap" }}>
                        {gallery.map((img, idx) => (
                            <button
                                key={img.src}
                                type="button"
                                style={{ padding: 0, border: 0, background: "none", cursor: "pointer", borderRadius: 4 }}
                                onClick={() => {
                                    setInitIndex(idx);
                                    setGalleryOpen(true);
                                }}
                            >
                                <img
                                    src={img.src}
                                    alt={img.alt}
                                    style={{ width: 120, height: 80, objectFit: "cover", display: "block", borderRadius: 4 }}
                                />
                            </button>
                        ))}
                    </div>
                    <div className="buttons mt-4">
                        <button
                            type="button"
                            className="button is-light"
                            onClick={() => {
                                setInitIndex(5);
                                setGalleryOpen(true);
                            }}
                        >
                            Open at index 5
                        </button>
                        <button type="button" className="button is-light" onClick={openShrinkingGallery}>
                            Remove the last image while open
                        </button>
                    </div>
                    <p className="help">
                        An <code>initialIndex</code> beyond the list and a list that grows shorter while the viewer is open both show the
                        last image that is left: the second button removes an image 1.5&nbsp;s after the opening.
                    </p>
                    <ImageViewer images={gallery} visible={galleryOpen} initialIndex={initIndex} onClose={closeGallery} />
                </div>
            </div>
        </section>
    );
};

export default ImageViewerExamples;
