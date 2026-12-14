import { FC, useState } from "react";

import Button from "@bodynarf/react.components/components/button";
import { ButtonStyle, ElementSize } from "@bodynarf/react.components";

/** A button that is loading for 2 seconds after every click */
const SaveButton: FC = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [saves, setSaves] = useState(0);

    return (
        <div className="is-flex is-align-items-center">
            <Button
                style={ButtonStyle.Primary}
                caption="Save"
                icon={{ name: "floppy" }}
                isLoading={isLoading}
                onClick={() => {
                    setSaves(saves + 1);
                    setIsLoading(true);

                    setTimeout(() => setIsLoading(false), 2000);
                }}
            />
            <span className="ml-3">Saved {saves} {saves === 1 ? "time" : "times"}</span>
        </div>
    );
};

const ButtonExamples: FC = () => (
    <section className="section">
        <div className="container">
            <h1 className="title is-3">Button</h1>

            {/* Styles */}
            <div className="box">
                <p className="subtitle is-5">Styles</p>
                <div className="buttons">
                    <Button style={ButtonStyle.Default}  caption="Default"  onClick={() => console.log("Default")} />
                    <Button style={ButtonStyle.Primary}  caption="Primary"  onClick={() => console.log("Primary")} />
                    <Button style={ButtonStyle.Link}     caption="Link"     onClick={() => console.log("Link")} />
                    <Button style={ButtonStyle.Info}     caption="Info"     onClick={() => console.log("Info")} />
                    <Button style={ButtonStyle.Success}  caption="Success"  onClick={() => console.log("Success")} />
                    <Button style={ButtonStyle.Warning}  caption="Warning"  onClick={() => console.log("Warning")} />
                    <Button style={ButtonStyle.Danger}   caption="Danger"   onClick={() => console.log("Danger")} />
                    <Button style={ButtonStyle.White}    caption="White"    onClick={() => console.log("White")} />
                    <Button style={ButtonStyle.Light}    caption="Light"    onClick={() => console.log("Light")} />
                    <Button style={ButtonStyle.Dark}     caption="Dark"     onClick={() => console.log("Dark")} />
                    <Button style={ButtonStyle.Black}    caption="Black"    onClick={() => console.log("Black")} />
                    <Button style={ButtonStyle.Text}     caption="Text"     onClick={() => console.log("Text")} />
                    <Button style={ButtonStyle.Ghost}    caption="Ghost"    onClick={() => console.log("Ghost")} />
                </div>
            </div>

            {/* Sizes */}
            <div className="box">
                <p className="subtitle is-5">Sizes</p>
                <div className="buttons">
                    <Button style={ButtonStyle.Primary} caption="Small"  size={ElementSize.Small}  onClick={() => {}} />
                    <Button style={ButtonStyle.Primary} caption="Normal" size={ElementSize.Normal} onClick={() => {}} />
                    <Button style={ButtonStyle.Primary} caption="Medium" size={ElementSize.Medium} onClick={() => {}} />
                    <Button style={ButtonStyle.Primary} caption="Large"  size={ElementSize.Large}  onClick={() => {}} />
                </div>
            </div>

            {/* Modifiers */}
            <div className="box">
                <p className="subtitle is-5">Modifiers</p>
                <div className="buttons">
                    <Button style={ButtonStyle.Primary}  caption="Normal"            onClick={() => {}} />
                    <Button style={ButtonStyle.Primary}  caption="Light"    light     onClick={() => {}} />
                    <Button style={ButtonStyle.Primary}  caption="Outlined" outlined  onClick={() => {}} />
                    <Button style={ButtonStyle.Primary}  caption="Rounded"  rounded   onClick={() => {}} />
                    <Button style={ButtonStyle.Primary}  caption="Loading"  isLoading onClick={() => {}} />
                    <Button style={ButtonStyle.Primary}  caption="Disabled" disabled  onClick={() => {}} />
                    <Button style={ButtonStyle.Primary}  caption="Static"   static    onClick={() => {}} />
                    <Button style={ButtonStyle.Primary}  caption="Loading, disabled" isLoading disabled onClick={() => {}} />
                    <Button style={ButtonStyle.Primary}  caption="Static, disabled"   static   disabled onClick={() => {}} />
                </div>
                <p className="help mt-2">
                    <code>isLoading</code> and <code>static</code> block the button the way <code>disabled</code> does:
                    it takes no click, Enter or Space, and Tab skips it. The look of the button stays the same,
                    a loading button reports <code>aria-busy</code>. Together with <code>disabled</code> the button looks disabled.
                </p>
            </div>

            {/* Loading state */}
            <div className="box">
                <p className="subtitle is-5">Loading State</p>
                <p className="help mb-4">
                    Click saves: the button is loading for 2 seconds. While it is loading it takes no
                    click, Enter or Space, and Tab skips it.
                </p>
                <SaveButton />
            </div>

            {/* With icon */}
            <div className="box">
                <p className="subtitle is-5">With Icon</p>
                <div className="buttons">
                    <Button style={ButtonStyle.Primary} caption="Save"   icon={{ name: "floppy" }}     onClick={() => {}} />
                    <Button style={ButtonStyle.Danger}  caption="Delete" icon={{ name: "trash" }}      onClick={() => {}} />
                    <Button style={ButtonStyle.Info}    caption="Edit"   icon={{ name: "pencil" }}     onClick={() => {}} />
                    <Button style={ButtonStyle.Success} caption="Done"   icon={{ name: "check-lg" }}   onClick={() => {}} />
                </div>
                <p className="help mt-2">Icon only (no caption)</p>
                <div className="buttons mt-2">
                    <Button style={ButtonStyle.Primary} icon={{ name: "floppy" }}  onClick={() => {}} />
                    <Button style={ButtonStyle.Danger}  icon={{ name: "trash" }}   onClick={() => {}} />
                    <Button style={ButtonStyle.Info}    icon={{ name: "pencil" }}  onClick={() => {}} />
                    <Button style={ButtonStyle.Warning} icon={{ name: "gear" }}    onClick={() => {}} />
                </div>
            </div>
        </div>
    </section>
);

export default ButtonExamples;
