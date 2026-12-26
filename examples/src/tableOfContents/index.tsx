import { FC, useId, useRef, useState } from "react";

import TableOfContents from "@bodynarf/react.components/components/tableOfContents";
import { TableOfContentsItem } from "@bodynarf/react.components";

const SECTIONS: TableOfContentsItem[] = [
    { label: "Introduction", anchor: "#toc-intro", order: 0 },
    { label: "Getting Started", anchor: "#toc-start", order: 0 },
    { label: "Installation", anchor: "#toc-install", order: 1 },
    { label: "Usage", anchor: "#toc-usage", order: 1 },
    { label: "Advanced", anchor: "#toc-advanced", order: 0 },
    { label: "Theming", anchor: "#toc-theming", order: 1 },
    { label: "API Reference", anchor: "#toc-api", order: 0 }
];

const BOX_SECTIONS: TableOfContentsItem[] = [
    { label: "Without root", anchor: "#toc-box-window", order: 0 },
    { label: "Container", anchor: "#toc-box-container", order: 0 },
    { label: "Sticky header", anchor: "#toc-box-header", order: 1 },
    { label: "Focus and address", anchor: "#toc-box-focus", order: 1 },
    { label: "The last section", anchor: "#toc-box-last", order: 0 }
];

/** Height of the sticky header in the scrollable container, in pixels */
const STICKY_HEADER_HEIGHT = 52;

const Section: FC<{ id: string; title: string; body: string; minHeight?: string }> = ({ id, title, body, minHeight = "65vh" }) => (
    <section id={id} style={{ minHeight, paddingTop: "1rem", paddingBottom: "2rem" }}>
        <h2 className="title is-4">{title}</h2>
        <p className="block">{body}</p>
    </section>
);

const TableOfContentsExamples: FC = () => {
    const containerRef = useRef<HTMLDivElement>(null);
    const lineId = useId();
    const offsetId = useId();

    const [activationLine, setActivationLine] = useState(0.3);
    const [scrollOffset, setScrollOffset] = useState(0);

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">Table of Contents</h1>

                <p className="block help">
                    Scroll the content — the current entry is the last section whose top edge has passed the activation line, and it reports
                    itself with <code>aria-current=&quot;location&quot;</code>. Click an entry to scroll to it: the address gets the anchor
                    of the section and the focus moves to it. <code>title</code> is also the name of the <code>&lt;nav&gt;</code> landmark.
                    <code>order</code> controls the indent.
                </p>

                <div className="box">
                    <div className="field">
                        <label className="label" htmlFor={lineId}>
                            Activation line: {Math.round(activationLine * 100)}% of the height (
                            <code>activationLine=&#123;{activationLine.toFixed(1)}&#125;</code>)
                        </label>
                        <input
                            id={lineId}
                            className="input"
                            type="range"
                            min={0.1}
                            max={0.9}
                            step={0.1}
                            value={activationLine}
                            onChange={(e) => setActivationLine(Number(e.target.value))}
                        />
                        <p className="help">
                            Drag it while the content is scrolled: the highlight moves to another section at once. A low line highlights the
                            next section earlier.
                        </p>
                    </div>

                    <div className="field">
                        <label className="label" htmlFor={offsetId}>
                            <code>scrollOffset</code> for the scrollable container below
                        </label>
                        <input
                            id={offsetId}
                            className="input"
                            type="number"
                            min={0}
                            max={150}
                            value={scrollOffset}
                            onChange={(e) => setScrollOffset(Math.max(0, Number(e.target.value) || 0))}
                        />
                        <p className="help">
                            The sticky header of the container is {STICKY_HEADER_HEIGHT} px high. With <code>0</code> a click hides the top
                            of the section under it; set <code>{STICKY_HEADER_HEIGHT}</code> and the section starts right below the header.
                        </p>
                    </div>
                </div>

                <p className="block help">
                    The first list is given no <code>root</code>: the sections are watched in whatever scrolls them, here the area of the
                    page and not the window.
                </p>

                <div className="columns">
                    {/* Sticky TOC: the scrolling container is found by the sections */}
                    <div className="column is-3">
                        <div style={{ position: "sticky", top: "1rem" }}>
                            <TableOfContents title="Contents" items={SECTIONS} activationLine={activationLine} />
                        </div>
                    </div>

                    {/* Scrollable content of the page */}
                    <div className="column">
                        <Section
                            id="toc-intro"
                            title="Introduction"
                            body="Welcome to the Table of Contents demo. This component watches the sections on the right and highlights the one currently in view."
                        />
                        <Section
                            id="toc-start"
                            title="Getting Started"
                            body="Each entry maps to an anchor selector. The component queries the DOM for that element and watches it while the page is scrolled."
                        />
                        <Section
                            id="toc-install"
                            title="Installation"
                            body="Indented entry (order = 1) — a subsection of Getting Started."
                        />
                        <Section
                            id="toc-usage"
                            title="Usage"
                            body="Another indented subsection demonstrating nesting via the order property."
                        />
                        <Section
                            id="toc-advanced"
                            title="Advanced"
                            body="Back to the top level. Scroll up: the highlight stays on this section until the top of the section above has passed the activation line."
                        />
                        <Section
                            id="toc-theming"
                            title="Theming"
                            body="Indented subsection under Advanced. Colors and spacing are driven by the SCSS variables."
                        />
                        <Section
                            id="toc-api"
                            title="API Reference"
                            body="The final section. It is highlighted at the end of the page, even when its top edge stays below the activation line."
                        />
                    </div>
                </div>

                <h2 className="title is-4 mt-6">A scrollable container and a sticky header</h2>

                <p className="block help">
                    <code>root</code> names the scrolling container, here by a ref. The sections are watched and scrolled in it, not in the
                    page: scroll the box and click the entries.
                </p>

                <div className="columns">
                    <div className="column is-3">
                        <TableOfContents
                            title="In a container"
                            items={BOX_SECTIONS}
                            root={containerRef}
                            activationLine={activationLine}
                            scrollOffset={scrollOffset}
                        />
                    </div>

                    <div className="column">
                        <div ref={containerRef} style={{ height: "70vh", overflowY: "auto" }} className="box p-0">
                            <div
                                className="has-background-primary has-text-white is-unselectable"
                                style={{ position: "sticky", top: 0, height: STICKY_HEADER_HEIGHT, padding: "0.75rem 1.25rem" }}
                            >
                                Sticky header inside the container
                            </div>

                            <div className="px-5">
                                <Section
                                    id="toc-box-window"
                                    title="Without root"
                                    body="Without `root` the sections are watched in whatever scrolls them. Here `root` names the box: its scroll is counted, and a click scrolls it."
                                    minHeight="50vh"
                                />
                                <Section
                                    id="toc-box-container"
                                    title="Container"
                                    body="The position of every section is counted from the top edge of the box. The list on the left stays where it is."
                                    minHeight="50vh"
                                />
                                <Section
                                    id="toc-box-header"
                                    title="Sticky header"
                                    body="Click this entry with `scrollOffset` set to 0: the header covers the title. Set it to 52 and click again."
                                    minHeight="50vh"
                                />
                                <Section
                                    id="toc-box-focus"
                                    title="Focus and address"
                                    body="After a click the focus is on this section, and the address line ends with its anchor. No new history entry is added."
                                    minHeight="50vh"
                                />
                                <Section
                                    id="toc-box-last"
                                    title="The last section"
                                    body="A short last section: it becomes current at the end of the box."
                                    minHeight="5rem"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default TableOfContentsExamples;
