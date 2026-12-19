import { FC, useState } from "react";

import ToggleButton from "@bodynarf/react.components/components/toggleButton";
import { ButtonStyle, ElementPosition, ElementSize } from "@bodynarf/react.components";

const ToggleButtonExamples: FC = () => {
    const [soundOn, setSoundOn] = useState(true);
    const [wifiOn, setWifiOn] = useState(false);

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">Toggle Button</h1>

                <p className="block help">
                    Button that keeps a pressed state: solid when active, with <code>outlined</code> the inactive button is outlined, with{" "}
                    <code>light</code> both are pale. Works in controlled (<code>active</code>) and uncontrolled (<code>defaultActive</code>
                    ) modes.
                </p>

                {/* Uncontrolled */}
                <div className="box">
                    <p className="subtitle is-5">Uncontrolled</p>
                    <div className="buttons">
                        <ToggleButton
                            caption="Bold"
                            icon={{ name: "type-bold" }}

                            onToggle={(active) => console.log("bold:", active)}
                        />
                        <ToggleButton
                            caption="Italic"
                            icon={{ name: "type-italic" }}
                            defaultActive

                            onToggle={(active) => console.log("italic:", active)}
                        />
                        <ToggleButton caption="Underline" icon={{ name: "type-underline" }} />
                    </div>
                    <p className="help mt-2">
                        The component keeps its own state; <code>onToggle</code> reports the new value on every click.
                    </p>
                </div>

                {/* Controlled */}
                <div className="box">
                    <p className="subtitle is-5">Controlled</p>
                    <div className="buttons">
                        <ToggleButton
                            caption="Sound"
                            icon={{ name: "volume-up" }}

                            active={soundOn}
                            onToggle={setSoundOn}
                        />
                        <ToggleButton
                            caption="Wi-Fi"
                            icon={{ name: "wifi", position: ElementPosition.Right }}

                            style={ButtonStyle.Info}
                            active={wifiOn}
                            onToggle={setWifiOn}
                        />
                    </div>
                    <p className="help mt-2">
                        Sound: <code>{String(soundOn)}</code>; Wi-Fi: <code>{String(wifiOn)}</code>.
                    </p>
                </div>

                {/* Styles */}
                <div className="box">
                    <p className="subtitle is-5">Styles</p>
                    <div className="buttons">
                        <ToggleButton caption="Primary" style={ButtonStyle.Primary} defaultActive />
                        <ToggleButton caption="Link" style={ButtonStyle.Link} defaultActive />
                        <ToggleButton caption="Info" style={ButtonStyle.Info} defaultActive />
                        <ToggleButton caption="Success" style={ButtonStyle.Success} defaultActive />
                        <ToggleButton caption="Warning" style={ButtonStyle.Warning} defaultActive />
                        <ToggleButton caption="Danger" style={ButtonStyle.Danger} defaultActive />
                    </div>
                    <p className="help mt-2">
                        Active buttons are solid; an inactive one is solid too until <code>outlined</code> is set.
                    </p>
                </div>

                {/* Sizes */}
                <div className="box">
                    <p className="subtitle is-5">Sizes</p>
                    <div className="buttons">
                        <ToggleButton caption="Small" size={ElementSize.Small} defaultActive />
                        <ToggleButton caption="Normal" size={ElementSize.Normal} defaultActive />
                        <ToggleButton caption="Medium" size={ElementSize.Medium} defaultActive />
                        <ToggleButton caption="Large" size={ElementSize.Large} defaultActive />
                    </div>
                    <p className="help mt-2">
                        Icon only: the padding follows the size, so the button is as tall as the text button of the same size
                    </p>
                    <div className="buttons mt-2">
                        <ToggleButton icon={{ name: "volume-up" }} title="Volume" size={ElementSize.Small} defaultActive />
                        <ToggleButton icon={{ name: "volume-up" }} title="Volume" size={ElementSize.Normal} defaultActive />
                        <ToggleButton icon={{ name: "volume-up" }} title="Volume" size={ElementSize.Medium} defaultActive />
                        <ToggleButton icon={{ name: "volume-up" }} title="Volume" size={ElementSize.Large} defaultActive />
                    </div>
                </div>

                {/* Modifiers */}
                <div className="box">
                    <p className="subtitle is-5">Modifiers</p>
                    <div className="buttons">
                        <ToggleButton caption="Rounded" rounded defaultActive />
                        <ToggleButton caption="Outlined inactive" outlined />
                        <ToggleButton caption="Outlined active" outlined defaultActive />
                        <ToggleButton caption="Not outlined (always solid)" />
                        <ToggleButton caption="Disabled" disabled defaultActive />
                        <ToggleButton caption="Disabled inactive" disabled />
                        <ToggleButton caption="role radio" role="radio" defaultActive />
                    </div>
                    <p className="help mt-2">
                        With <code>role=&quot;radio&quot;</code> the state is reported with <code>aria-checked</code>, otherwise with{" "}
                        <code>aria-pressed</code>
                    </p>
                    <p className="help mt-2">Icon only (no caption)</p>
                    <div className="buttons mt-2">
                        <ToggleButton icon={{ name: "volume-up" }} title="Volume" />
                        <ToggleButton icon={{ name: "moon-stars" }} title="Night mode" defaultActive />
                        <ToggleButton icon={{ name: "bell" }} title="Notifications" />
                        <ToggleButton icon={{ name: "lock" }} title="Locked" disabled defaultActive />
                    </div>
                </div>

                {/* Light */}
                <div className="box">
                    <p className="subtitle is-5">Light</p>
                    <div className="buttons">
                        <ToggleButton caption="Inactive" light />
                        <ToggleButton caption="Active" light defaultActive />
                        <ToggleButton caption="Outlined inactive" light outlined />
                        <ToggleButton caption="Outlined active" light outlined defaultActive />
                        <ToggleButton caption="Info" style={ButtonStyle.Info} light defaultActive />
                    </div>
                    <p className="help mt-2">
                        <code>light</code> is the pale version of the color: the active button is a shade darker instead of solid. With{" "}
                        <code>outlined</code> the inactive button keeps the pale background
                    </p>
                </div>

                {/* Loading and static */}
                <div className="box">
                    <p className="subtitle is-5">Loading and static</p>
                    <div className="buttons">
                        <ToggleButton caption="Loading" isLoading defaultActive />
                        <ToggleButton caption="Loading inactive" isLoading />
                        <ToggleButton caption="Static" static />
                        <ToggleButton caption="Static active" static defaultActive />
                        <ToggleButton caption="Loading and disabled" isLoading disabled />
                    </div>
                    <p className="help mt-2">
                        <code>isLoading</code> and <code>static</code> lock the button: it takes no focus and a click does nothing, the look
                        stays. Together with <code>disabled</code> it looks disabled
                    </p>
                </div>
            </div>
        </section>
    );
};

export default ToggleButtonExamples;
