import { type FC, useState } from "react";
import { Badge, DataList, ElementColor, Group, Icon, Stat, Tag } from "@bodynarf/react.components";

import "./style.scss";

const status = [
    ["Published", ElementColor.Success],
    ["Draft", ElementColor.Warning],
    ["Archived", ElementColor.Default]
] as const;

const Summary: FC<{ title: string; theme?: "light" | "dark"; instructor?: string }> = ({ title, theme, instructor }) => {
    const [enabled, setEnabled] = useState(true);

    return (
        <section className="summary-sample" aria-label={title} data-bbr-theme={enabled ? theme : undefined}>
            <header>
                <h3>{title}</h3>
                {theme && (
                    <button className="button is-small" type="button" aria-pressed={enabled} onClick={() => setEnabled(!enabled)}>
                        {enabled ? "Remove theme" : "Restore theme"}
                    </button>
                )}
            </header>
            <Group gap={0.75} align="stretch">
                <Stat label="Course views" value="12,485,630" />
                <Stat label="Active courses" value={16} />
            </Group>
            <div className="summary-details">
                <h4>
                    <Icon name="collection" /> Interaction design
                </h4>
                <Group gap={0.5}>
                    {status.map(([content, style]) => (
                        <Tag key={content} content={content} style={style} iconLeft={{ name: "circle-fill" }} />
                    ))}
                </Group>
                <DataList orientation="vertical">
                    <DataList.Item>
                        <DataList.Label>Collection</DataList.Label>
                        <DataList.Value>IntroductionToAccessibleLearningEnvironments</DataList.Value>
                    </DataList.Item>
                    <DataList.Item>
                        <DataList.Label>Instructor</DataList.Label>
                        <DataList.Value>{instructor ?? "Not assigned"}</DataList.Value>
                    </DataList.Item>
                </DataList>
                <DataList orientation="vertical">
                    <DataList.Item>
                        <DataList.Label>Format</DataList.Label>
                        <DataList.Value>Workshop</DataList.Value>
                    </DataList.Item>
                </DataList>
                <Badge value={3} style={ElementColor.Default}>
                    Updates
                </Badge>
            </div>
        </section>
    );
};

const LocalSummaries: FC = () => (
    <div className="summary-samples">
        <Summary title="Original" />
        <Summary title="Light" theme="light" />
        <Summary title="Dark" theme="dark" />
    </div>
);

export default LocalSummaries;
