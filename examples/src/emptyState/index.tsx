import { FC } from "react";

import EmptyState from "@bodynarf/react.components/components/emptyState";
import { ButtonStyle } from "@bodynarf/react.components/components/button";
import { ElementColor } from "@bodynarf/react.components";

const EmptyStateExamples: FC = () => (
    <section className="section">
        <div className="container">
            <h1 className="title is-3">EmptyState</h1>

            {/* Default */}
            <div className="box">
                <p className="subtitle is-5">Default</p>
                <EmptyState title="Nothing here yet" description="Start by adding some items to your list." />
            </div>

            {/* With action button */}
            <div className="box">
                <p className="subtitle is-5">With action button</p>
                <EmptyState
                    title="No results found"
                    description="Try adjusting your search or filters."
                    icon="search"
                    action={{ style: ButtonStyle.Primary, caption: "Clear filters", onClick: () => alert("Filters cleared") }}
                />
            </div>

            {/* Compact */}
            <div className="box">
                <p className="subtitle is-5">compact</p>
                <EmptyState title="No items" compact />
            </div>

            {/* Colors */}
            <div className="box">
                <p className="subtitle is-5">Colors</p>
                <div className="is-flex" style={{ flexDirection: "column", gap: "1rem" }}>
                    {(
                        [
                            [ElementColor.Default, "Default"],
                            [ElementColor.Primary, "Primary"],
                            [ElementColor.Success, "Success"],
                            [ElementColor.Warning, "Warning"],
                            [ElementColor.Danger, "Danger"],
                            [ElementColor.Info, "Info"]
                        ] as const
                    ).map(([c, label]) => (
                        <EmptyState
                            key={c}
                            title={`${label} empty state`}
                            description="A short description to explain the situation."
                            style={c}
                            compact
                        />
                    ))}
                </div>
            </div>

            {/* Custom children */}
            <div className="box">
                <p className="subtitle is-5">Custom children slot</p>
                <EmptyState title="Invite your team" description="Collaborate with others by sending an invitation." icon="people">
                    <div className="field has-addons mt-3">
                        <div className="control is-expanded">
                            <input className="input is-small" type="email" placeholder="colleague@example.com" />
                        </div>
                        <div className="control">
                            <button type="button" className="button is-primary is-small">
                                Invite
                            </button>
                        </div>
                    </div>
                </EmptyState>
            </div>
        </div>
    </section>
);

export default EmptyStateExamples;
