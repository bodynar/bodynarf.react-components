import { type FC, useState } from "react";
import { Button, ButtonStyle, ElementSize } from "@bodynarf/react.components";

import "./style.scss";

const titles = { light: "Light", dark: "Dark" };

const Sample: FC<{ theme?: "light" | "dark" }> = ({ theme }) => {
    const [enabled, setEnabled] = useState(true);
    const [submissions, setSubmissions] = useState(0);
    const [busy, setBusy] = useState(false);
    const title = theme ? titles[theme] : "Original";

    return (
        <section className="button-sample" aria-label={title} data-bbr-theme={enabled ? theme : undefined}>
            <div className="is-flex is-align-items-center is-justify-content-space-between">
                <h3 className="has-text-weight-semibold">{title}</h3>
                {theme && (
                    <label className="checkbox">
                        <input type="checkbox" checked={enabled} onChange={(event) => setEnabled(event.target.checked)} /> Apply theme
                    </label>
                )}
            </div>
            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    setSubmissions((count) => count + 1);
                    setBusy(true);
                }}
            >
                <div className="buttons">
                    <Button type="submit" caption="Create" isLoading={busy} />
                    <Button type="button" caption="Reset" style={ButtonStyle.Dark} onClick={() => setBusy(false)} />
                    <Button type="button" icon={{ name: "bookmark" }} ariaLabel="Bookmark" />
                    <Button type="button" caption="Unavailable" disabled />
                </div>
                <output>Submissions: {submissions}</output>
            </form>
            <div className="buttons">
                <Button caption="Small" size={ElementSize.Small} />
                <Button caption="Normal" size={ElementSize.Normal} />
                <Button caption="Medium" size={ElementSize.Medium} />
                <Button caption="Large" size={ElementSize.Large} />
                <Button caption="Outlined" outlined />
                <Button caption="Static" static />
            </div>
        </section>
    );
};

const LocalButtons: FC = () => (
    <div className="box">
        <h2 className="subtitle is-5">Local button themes</h2>
        <p>Toggle either theme independently. Create submits once and stays busy until you press Reset.</p>
        <div className="button-samples">
            <Sample />
            <Sample theme="light" />
            <Sample theme="dark" />
        </div>
    </div>
);

export default LocalButtons;
