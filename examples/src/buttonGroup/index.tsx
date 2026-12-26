import { FC } from "react";

import ButtonGroup from "@bodynarf/react.components/components/buttonGroup";
import { ButtonStyle, ElementSize } from "@bodynarf/react.components";

/** Every color of `ButtonStyle`, as the group `style` takes it */
const COLORS = [
    [ButtonStyle.Default, "Default"],
    [ButtonStyle.Primary, "Primary"],
    [ButtonStyle.Link, "Link"],
    [ButtonStyle.Info, "Info"],
    [ButtonStyle.Success, "Success"],
    [ButtonStyle.Warning, "Warning"],
    [ButtonStyle.Danger, "Danger"],
    [ButtonStyle.White, "White"],
    [ButtonStyle.Light, "Light"],
    [ButtonStyle.Dark, "Dark"],
    [ButtonStyle.Black, "Black"],
    [ButtonStyle.Text, "Text"],
    [ButtonStyle.Ghost, "Ghost"]
] as const;

const ButtonGroupExamples: FC = () => (
    <section className="section">
        <div className="container">
            <h1 className="title is-3">Button Group</h1>

            <p className="block help">
                A set of attached buttons sharing one style, size, and variant. Use <code>vertical</code> to stack them. The group has{" "}
                <code>role=&quot;group&quot;</code>; <code>ariaLabel</code> names it — what its buttons do together.
            </p>

            {/* Horizontal */}
            <div className="box">
                <p className="subtitle is-5">Horizontal</p>
                <ButtonGroup
                    items={[
                        { id: "save", caption: "Save", icon: { name: "save" }, onClick: () => console.log("save") },
                        { id: "edit", caption: "Edit", icon: { name: "pencil" }, onClick: () => console.log("edit") },
                        { id: "delete", caption: "Delete", icon: { name: "trash" }, disabled: true }
                    ]}
                />
                <p className="help mt-2">
                    Without <code>style</code> the buttons are primary. An item with <code>id</code> is keyed by it: set it when the buttons
                    change and a button must keep its state through the re-renders.
                </p>
            </div>

            {/* Vertical */}
            <div className="box">
                <p className="subtitle is-5">Vertical</p>
                <div style={{ maxWidth: "240px" }}>
                    <ButtonGroup
                        vertical
                        style={ButtonStyle.Link}
                        items={[
                            { caption: "Profile", icon: { name: "person" } },
                            { caption: "Settings", icon: { name: "gear" } },
                            { caption: "Logout", icon: { name: "box-arrow-right" } }
                        ]}
                    />
                </div>
            </div>

            {/* Variants */}
            <div className="box">
                <p className="subtitle is-5">Variants</p>
                <div className="field">
                    <ButtonGroup
                        outlined
                        style={ButtonStyle.Info}
                        ariaLabel="Text alignment"
                        items={[{ caption: "Left" }, { caption: "Center" }, { caption: "Right" }]}
                    />
                </div>
                <div className="field">
                    <ButtonGroup
                        rounded
                        light
                        style={ButtonStyle.Success}
                        items={[{ caption: "Yes" }, { caption: "No" }, { caption: "Maybe" }]}
                    />
                    <div className="field">
                        <ButtonGroup vertical rounded style={ButtonStyle.Success} light items={[{ caption: "Only one button" }]} />
                    </div>
                    <p className="help">
                        A vertical group is an attached column: only the corners between the buttons are square; a single button of a{" "}
                        <code>rounded</code> group is rounded on all four corners.
                    </p>
                </div>
            </div>

            {/* Sizes */}
            <div className="box">
                <p className="subtitle is-5">Sizes</p>
                {([ElementSize.Small, ElementSize.Normal, ElementSize.Medium, ElementSize.Large] as ElementSize[]).map((sz) => (
                    <div key={sz} className="field">
                        <ButtonGroup size={sz} style={ButtonStyle.Warning} items={[{ caption: `${sz} A` }, { caption: `${sz} B` }]} />
                    </div>
                ))}
            </div>

            {/* Colors */}
            <div className="box">
                <p className="subtitle is-5">Colors</p>
                <p className="help mb-4">
                    <code>style</code> is set once for the whole group and every button takes it: an item has no style of its own.
                </p>
                <div className="columns is-multiline">
                    {COLORS.map(([buttonStyle, label]) => (
                        <div key={buttonStyle} className="column is-4">
                            <p className="help mb-1">{label}</p>
                            <ButtonGroup style={buttonStyle} items={[{ caption: "Yes" }, { caption: "No" }, { caption: "Maybe" }]} />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    </section>
);

export default ButtonGroupExamples;
