import { FC, useState } from "react";

import AvatarGroup, { AvatarGroupItem } from "@bodynarf/react.components/components/avatarGroup";
import { AvatarShape, AvatarStatus, ElementSize } from "@bodynarf/react.components";

const TEAM: AvatarGroupItem[] = [
    { src: "https://i.pravatar.cc/80?img=12", alt: "Alice" },
    { src: "https://i.pravatar.cc/80?img=13", alt: "Bob" },
    { src: "https://i.pravatar.cc/80?img=14", alt: "Carol" },
    { src: "https://i.pravatar.cc/80?img=15", alt: "Dan" },
    { src: "https://i.pravatar.cc/80?img=16", alt: "Ethan" },
    { src: "https://i.pravatar.cc/80?img=17", alt: "Fiona" },
    { src: "https://i.pravatar.cc/80?img=18", alt: "Grace" }
];

const FIRST_FOUR: AvatarGroupItem[] = TEAM.slice(0, 4);

const MIXED_MEMBERS: AvatarGroupItem[] = [
    { src: "https://i.pravatar.cc/80?img=1", alt: "Alice" },
    { src: "https://i.pravatar.cc/80?img=2", alt: "Bob" },
    { src: "https://i.pravatar.cc/80?img=3", alt: "Carol" },
    { initials: "DH", color: "var(--bbr-link)" },
    { icon: "person-fill", color: "var(--bbr-grey-dark)" }
];

const COLOR_MEMBERS: AvatarGroupItem[] = [
    { initials: "AJ", color: "var(--bbr-link)" },
    { initials: "BS", color: "var(--bbr-success-dark)" },
    { initials: "CW", color: "var(--bbr-warning)", textColor: "var(--bbr-grey-darker)" },
    { icon: "person-fill", color: "var(--bbr-grey-dark)" },
    { icon: "robot", color: "var(--bbr-danger-dark)" }
];

const STATUS_MEMBERS: AvatarGroupItem[] = [
    { src: "https://i.pravatar.cc/80?img=12", alt: "Alice", status: AvatarStatus.Online },
    { src: "https://i.pravatar.cc/80?img=13", alt: "Bob", status: AvatarStatus.Away },
    { src: "https://i.pravatar.cc/80?img=14", alt: "Carol", status: AvatarStatus.Offline },
    { initials: "DH", color: "var(--bbr-link)", status: AvatarStatus.Online },
    { src: "https://i.pravatar.cc/80?img=15", alt: "Dan", status: AvatarStatus.Away }
];

const MIXED_SHAPES: AvatarGroupItem[] = [
    { src: "https://i.pravatar.cc/80?img=16", alt: "Ethan", shape: AvatarShape.Circle },
    { src: "https://i.pravatar.cc/80?img=17", alt: "Fiona" },
    { initials: "GM", color: "var(--bbr-link)" },
    { src: "https://i.pravatar.cc/80?img=18", alt: "Grace", shape: AvatarShape.Square }
];

const LABELED_MEMBERS: AvatarGroupItem[] = [
    { src: "https://i.pravatar.cc/80?img=12", alt: "Alice" },
    { src: "https://i.pravatar.cc/80?img=13", alt: "Bob" },
    { src: "https://i.pravatar.cc/80?img=14", alt: "Carol", label: "Carol (on leave)" },
    { initials: "OW", color: "var(--bbr-link)" },
    { icon: "person-fill", color: "var(--bbr-grey-dark)" },
    { icon: "robot", color: "var(--bbr-grey-dark)", label: "Build bot" }
];

const SIZES: Array<{ label: string; value: ElementSize }> = [
    { label: "small", value: ElementSize.Small },
    { label: "normal", value: ElementSize.Normal },
    { label: "medium", value: ElementSize.Medium },
    { label: "large", value: ElementSize.Large }
];

/** All AvatarGroup component variations */
const AvatarGroupExamples: FC = () => {
    const [lastOpened, setLastOpened] = useState<string>();

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">AvatarGroup</h1>

                {/* Basic */}
                <div className="box">
                    <p className="subtitle is-5">Basic</p>
                    <p className="help mb-4">
                        <code>items</code> takes the props of <code>Avatar</code> for every member: an image, initials or an icon. Up to{" "}
                        <code>maxVisible</code> avatars stand in the row — 5 by default, so these five need no <code>+N</code>.
                    </p>
                    <AvatarGroup items={MIXED_MEMBERS} />
                </div>

                {/* Overflow */}
                <div className="box">
                    <p className="subtitle is-5">Overflow</p>
                    <p className="help mb-4">
                        The members beyond <code>maxVisible</code> collapse into a <code>+N</code> avatar. Click it to open the popover with
                        them: it is rendered at the end of <code>&lt;body&gt;</code>, flips up when there is no room below and closes on
                        Escape or a click outside.
                    </p>
                    <div className="columns">
                        <div className="column">
                            <p className="help mb-1">
                                <code>maxVisible</code> omitted
                            </p>
                            <AvatarGroup items={TEAM} />
                        </div>
                        <div className="column">
                            <p className="help mb-1">
                                <code>maxVisible=&quot;3&quot;</code>
                            </p>
                            <AvatarGroup items={TEAM} maxVisible={3} />
                        </div>
                        <div className="column">
                            <p className="help mb-1">
                                <code>maxVisible=&quot;7&quot;</code>
                            </p>
                            <AvatarGroup items={TEAM} maxVisible={7} />
                        </div>
                    </div>
                    <p className="help">All three groups hold the same seven members.</p>
                </div>

                {/* Sizes */}
                <div className="box">
                    <p className="subtitle is-5">Sizes</p>
                    <div className="columns">
                        {SIZES.map(({ label, value }) => (
                            <div key={label} className="column is-3">
                                <p className="help mb-1">
                                    <code>size=&quot;{label}&quot;</code>
                                </p>
                                <AvatarGroup items={FIRST_FOUR} maxVisible={2} size={value} />
                            </div>
                        ))}
                    </div>
                    <p className="help">
                        The size of the group is applied to every avatar and to <code>+N</code>. The default is <code>normal</code>; a
                        <code>size</code> of an item is ignored — the row stays uniform.
                    </p>
                </div>

                {/* Shapes */}
                <div className="box">
                    <p className="subtitle is-5">Shapes</p>
                    <div className="columns">
                        <div className="column is-3">
                            <p className="help mb-1">
                                <code>shape</code> omitted
                            </p>
                            <AvatarGroup items={FIRST_FOUR} />
                        </div>
                        <div className="column is-3">
                            <p className="help mb-1">
                                <code>shape=&quot;square&quot;</code>
                            </p>
                            <AvatarGroup items={FIRST_FOUR} shape={AvatarShape.Square} />
                        </div>
                        <div className="column is-3">
                            <p className="help mb-1">
                                <code>shape=&quot;rounded-square&quot;</code>
                            </p>
                            <AvatarGroup items={FIRST_FOUR} shape={AvatarShape.RoundedSquare} />
                        </div>
                        <div className="column is-3">
                            <p className="help mb-1">
                                <code>shape</code> of an item
                            </p>
                            <AvatarGroup items={MIXED_SHAPES} shape={AvatarShape.RoundedSquare} />
                        </div>
                    </div>
                    <p className="help">
                        <code>shape</code> of the group is the shape of every avatar and always the shape of <code>+N</code>. The{" "}
                        <code>shape</code> of an item wins for that avatar alone — the first and the last member of the group on the right.
                    </p>
                </div>

                {/* Initials, icons and colors */}
                <div className="box">
                    <p className="subtitle is-5">Initials, icons and colors</p>
                    <p className="help mb-4">
                        A member without <code>src</code> shows its <code>initials</code> or an <code>icon</code> — a Bootstrap icon name
                        without <code>bi-</code>. <code>color</code> takes any valid CSS color, here it is a token of the library. The text
                        on it is white by default; <code>textColor</code> recolors it and works only together with <code>color</code>.
                    </p>
                    <AvatarGroup items={COLOR_MEMBERS} />
                </div>

                {/* Status */}
                <div className="box">
                    <p className="subtitle is-5">Status</p>
                    <p className="help mb-4">
                        <code>status</code> of a member draws the dot as on a single <code>Avatar</code>: online, away or offline.
                    </p>
                    <AvatarGroup items={STATUS_MEMBERS} />
                </div>

                {/* Labels of the collapsed members */}
                <div className="box">
                    <p className="subtitle is-5">Labels in the popover</p>
                    <p className="help mb-4">
                        The popover names a member by its <code>label</code>, then by <code>alt</code>, then by <code>initials</code>.
                        <code>label</code> works only for the members beyond <code>maxVisible</code>: here it renames Carol and names the
                        build bot, and the member with none of the three stands with an empty caption.
                    </p>
                    <AvatarGroup items={LABELED_MEMBERS} maxVisible={2} overflowPopoverTitle="Project members" />
                    <p className="help mt-3">
                        <code>overflowPopoverTitle</code> is the <code>title</code> of the popover and the tooltip of <code>+N</code>. The
                        default is <code>More</code>.
                    </p>
                </div>

                {/* Clickable members */}
                <div className="box">
                    <p className="subtitle is-5">Clickable members</p>
                    <p className="help mb-4">
                        A member with <code>onClick</code> is a real <code>&lt;button&gt;</code>: Tab to it, then Enter or Space. A member
                        that shows only an icon has no text to be announced: name it with <code>ariaLabel</code>. The members in the popover
                        are clickable in the same way.
                    </p>
                    <AvatarGroup
                        maxVisible={3}
                        items={[
                            { src: "https://i.pravatar.cc/80?img=12", alt: "Alice", onClick: () => setLastOpened("Alice") },
                            { src: "https://i.pravatar.cc/80?img=13", alt: "Bob", onClick: () => setLastOpened("Bob") },
                            {
                                icon: "person-plus",
                                color: "var(--bbr-success-dark)",
                                ariaLabel: "Invite a member",
                                onClick: () => setLastOpened("Invite a member")
                            },
                            { src: "https://i.pravatar.cc/80?img=14", alt: "Carol", onClick: () => setLastOpened("Carol") },
                            { src: "https://i.pravatar.cc/80?img=15", alt: "Dan", onClick: () => setLastOpened("Dan") }
                        ]}
                    />
                    <p className="help mt-2">
                        Last click: <strong>{lastOpened ?? "none yet"}</strong>. Carol and Dan are in the popover.
                    </p>
                </div>

                {/* Attributes */}
                <div className="box">
                    <p className="subtitle is-5">Attributes</p>
                    <p className="help mb-2">
                        <code>title</code> is the tooltip of the group — hover it. <code>className</code> goes to the wrapper{" "}
                        <code>&lt;div&gt;</code>: the Bulma helper makes the group inline, as wide as its avatars. <code>data</code> sets
                        the <code>data-test-id</code> and <code>data-team</code> attributes of the wrapper.
                    </p>
                    <AvatarGroup
                        items={TEAM}
                        maxVisible={4}
                        title="The design team"
                        className="is-inline-flex"
                        data={{ "test-id": "avatar-group-demo", team: "design" }}
                    />
                </div>
            </div>
        </section>
    );
};

export default AvatarGroupExamples;
