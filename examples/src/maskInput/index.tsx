import { FC, useState } from "react";

import MaskInput from "@bodynarf/react.components/components/primitives/maskInput";
import {
    ElementColor,
    ElementSize,
    InputAddon,
    LabelConfiguration,
    MaskPattern,
    MaskTokens,
    ValidationState,
    ValidationStatus
} from "@bodynarf/react.components";

const PHONE_MASK = "(999) 999-9999";
const CARD_MASK = "9999 9999 9999 9999";
const AMEX_MASK = "9999 999999 99999";

/** Array mask: strings are literals, regular expressions are slots */
const TIME_MASK: MaskPattern = [/[0-2]/, /[0-9]/, ":", /[0-5]/, /[0-9]/];

const LABEL: LabelConfiguration = { caption: "Phone:", horizontal: false };
const H_LABEL: LabelConfiguration = { caption: "Phone:", horizontal: true };

const VALID: ValidationState = { status: ValidationStatus.Valid, messages: ["Looks good!"] };
const INVALID: ValidationState = { status: ValidationStatus.Invalid, messages: ["Enter 10 digits"] };

const SIZES: ReadonlyArray<{ caption: string; size: ElementSize }> = [
    { caption: "Small", size: ElementSize.Small },
    { caption: "Normal", size: ElementSize.Normal },
    { caption: "Medium", size: ElementSize.Medium },
    { caption: "Large", size: ElementSize.Large }
];

const COLORS: ReadonlyArray<ElementColor> = [
    ElementColor.Primary,
    ElementColor.Link,
    ElementColor.Info,
    ElementColor.Success,
    ElementColor.Warning,
    ElementColor.Danger
];

const HEX_TOKENS: MaskTokens = { H: /[0-9A-Fa-f]/ };

const TOKEN_DEMOS: ReadonlyArray<{ caption: string; help: string; mask: string; placeholder: string; tokens?: MaskTokens }> = [
    { caption: "9", help: "digit", mask: "9999", placeholder: "1234" },
    { caption: "a", help: "letter, any case", mask: "aa-99", placeholder: "ab-12" },
    { caption: "A", help: "uppercase letter, lowercase is rejected", mask: "AA-99", placeholder: "AB-12" },
    { caption: "*", help: "digit or letter", mask: "***-***", placeholder: "a1b-c2d" },
    { caption: "\\X", help: "escaped character, taken as a literal", mask: "\\A\\*99", placeholder: "A*99" },
    { caption: "?", help: "the rest of the mask is optional", mask: "(999) 999-9999? x99999", placeholder: "(___) ___-____ x_____" },
    { caption: "tokens", help: "custom token H — hex digit", mask: "\\#HHHHHH", placeholder: "#a1b2c3", tokens: HEX_TOKENS }
];

/** Switches the card mask to the Amex format for the 34xx and 37xx numbers */
const modifyCard = (rawValue: string): { mask?: MaskPattern } | undefined =>
    rawValue.startsWith("34") || rawValue.startsWith("37") ? { mask: AMEX_MASK } : undefined;

/** Text addon shortcut */
const TEXT = (content: string): InputAddon => ({ type: "text", content, style: ElementColor.Info });

/** Icon addon shortcut */
const ICON = (name: string): InputAddon => ({ type: "icon", icon: { name } });

/** Button addon shortcut */
const BTN = (caption: string, onClick: () => void): InputAddon => ({ type: "button", caption, style: ElementColor.Primary, onClick });

const MaskInputExamples: FC = () => {
    const [basicValue, setBasicValue] = useState("");
    const [basicRaw, setBasicRaw] = useState("");
    const [controlled, setControlled] = useState("(555) 000-0000");
    const [cardRaw, setCardRaw] = useState("");
    const [events, setEvents] = useState({ blur: 0, keyDown: 0, keyUp: 0 });

    const countEvent = (name: "blur" | "keyDown" | "keyUp"): void => {
        setEvents((current) => ({ ...current, [name]: current[name] + 1 }));
    };

    const isAmex = cardRaw.startsWith("34") || cardRaw.startsWith("37");

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">MaskInput</h1>

                <p className="block help">
                    Text field that keeps the entered characters within a <code>mask</code>. Tokens: <code>9</code> — digit, <code>a</code>{" "}
                    — letter, <code>A</code> — uppercase letter, <code>*</code> — digit or letter. Any other character is a literal,{" "}
                    <code>\</code> escapes the next character, <code>?</code> makes the rest of the mask optional.
                </p>

                {/* Basic */}
                <div className="box">
                    <p className="subtitle is-5">Basic</p>
                    <p className="help mb-2">
                        Mask: <code>{PHONE_MASK}</code>
                    </p>
                    <MaskInput
                        placeholder="(___) ___-____"
                        mask={PHONE_MASK}
                        onValueChange={setBasicValue}
                        onRawValueChange={setBasicRaw}
                    />
                    <p className="help mt-2">
                        <code>value</code> and <code>onValueChange</code>: <strong>{basicValue || "(empty)"}</strong>
                    </p>
                    <p className="help">
                        <code>onRawValueChange</code>, without the literals: <strong>{basicRaw || "(empty)"}</strong>
                    </p>
                </div>

                {/* Default value */}
                <div className="box">
                    <p className="subtitle is-5">Default value</p>
                    <p className="help mb-2">
                        <code>defaultValue</code> is masked like typed text: 5551234567 is shown as (555) 123-4567
                    </p>
                    <MaskInput mask={PHONE_MASK} defaultValue="5551234567" />
                </div>

                {/* Controlled value */}
                <div className="box">
                    <p className="subtitle is-5">Controlled value</p>
                    <p className="help mb-2">
                        The <code>value</code> prop is driven by the state of the parent
                    </p>
                    <MaskInput mask={PHONE_MASK} value={controlled} onValueChange={setControlled} />
                    <div className="buttons mt-2">
                        <button type="button" className="button is-small" onClick={() => setControlled("(202) 555-0147")}>
                            Set from parent
                        </button>
                        <button type="button" className="button is-small" onClick={() => setControlled("")}>
                            Clear from parent
                        </button>
                    </div>
                </div>

                {/* Tokens */}
                <div className="box">
                    <p className="subtitle is-5">Mask tokens</p>
                    <div className="columns is-multiline">
                        {TOKEN_DEMOS.map((demo) => (
                            <div key={demo.caption} className="column is-6">
                                <p className="help mb-1">
                                    <strong>{demo.caption}</strong> — {demo.help}
                                </p>
                                <MaskInput mask={demo.mask} tokens={demo.tokens} placeholder={demo.placeholder} />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Array mask */}
                <div className="box">
                    <p className="subtitle is-5">Mask as an array</p>
                    <p className="help mb-2">
                        <code>mask</code> may be an array where strings are literals and regular expressions are slots. This one accepts{" "}
                        <code>[0-2][0-9]:[0-5][0-9]</code>
                    </p>
                    <MaskInput mask={TIME_MASK} placeholder="hh:mm" />
                </div>

                {/* transform */}
                <div className="box">
                    <p className="subtitle is-5">Transform</p>
                    <p className="help mb-2">
                        <code>transform</code> converts each typed character before the mask checks it. Lowercase letters become uppercase
                        here
                    </p>
                    <MaskInput mask="AA-99" transform={(char) => char.toUpperCase()} placeholder="AA-99" />
                </div>

                {/* modify */}
                <div className="box">
                    <p className="subtitle is-5">Modify</p>
                    <p className="help mb-2">
                        <code>modify</code> receives the raw value, already filtered by the current mask, and may return another mask: a
                        character the current mask drops never reaches it.
                        <kbd>Backspace</kbd> on a literal of the mask removes the entered character before it. Start typing with 34 or 37 to
                        switch from the 16-digit mask to the Amex one
                    </p>
                    <p className="help mb-2">
                        Current mask: <strong>{isAmex ? AMEX_MASK : CARD_MASK}</strong>
                    </p>
                    <MaskInput mask={CARD_MASK} modify={modifyCard} onRawValueChange={setCardRaw} clearable />
                    <p className="help mt-2">
                        Raw value: <strong>{cardRaw || "(empty)"}</strong>
                    </p>
                </div>

                {/* Labels */}
                <div className="box">
                    <p className="subtitle is-5">Labels</p>
                    <div className="mb-3">
                        <p className="help mb-1">Vertical</p>
                        <MaskInput mask={PHONE_MASK} label={LABEL} />
                    </div>
                    <p className="help mb-1">Horizontal</p>
                    <MaskInput mask={PHONE_MASK} label={H_LABEL} />
                </div>

                {/* Sizes */}
                <div className="box">
                    <p className="subtitle is-5">Sizes</p>
                    {SIZES.map(({ caption, size }) => (
                        <div key={size} className="mb-3">
                            <p className="help mb-1">{caption}</p>
                            <MaskInput mask={PHONE_MASK} size={size} />
                        </div>
                    ))}
                </div>

                {/* Colors */}
                <div className="box">
                    <p className="subtitle is-5">Colors</p>
                    <div className="columns is-multiline">
                        {COLORS.map((color) => (
                            <div key={color} className="column is-4">
                                <MaskInput mask={PHONE_MASK} style={color} placeholder={color} />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Validation state & hint */}
                <div className="box">
                    <p className="subtitle is-5">Validation state and hint</p>
                    <div className="columns">
                        <div className="column is-4">
                            <MaskInput mask={PHONE_MASK} validationState={VALID} placeholder="Valid" />
                        </div>
                        <div className="column is-4">
                            <MaskInput mask={PHONE_MASK} validationState={INVALID} placeholder="Invalid" />
                        </div>
                        <div className="column is-4">
                            <MaskInput mask={PHONE_MASK} hint={{ content: "Digits only" }} placeholder="With hint" />
                        </div>
                    </div>
                </div>

                {/* States */}
                <div className="box">
                    <p className="subtitle is-5">States</p>
                    <div className="columns">
                        <div className="column is-3">
                            <p className="help mb-1">Rounded</p>
                            <MaskInput mask={PHONE_MASK} rounded />
                        </div>
                        <div className="column is-3">
                            <p className="help mb-1">Disabled</p>
                            <MaskInput mask={PHONE_MASK} defaultValue="5551234567" disabled />
                        </div>
                        <div className="column is-3">
                            <p className="help mb-1">Readonly</p>
                            <MaskInput mask={PHONE_MASK} defaultValue="5551234567" readonly />
                        </div>
                        <div className="column is-3">
                            <p className="help mb-1">Loading</p>
                            <MaskInput mask={PHONE_MASK} defaultValue="5551234567" loading />
                        </div>
                    </div>
                    <p className="help mb-1">autoFocus: the field is focused when the page opens</p>
                    <MaskInput mask={PHONE_MASK} autoFocus />
                </div>

                {/* Attributes */}
                <div className="box">
                    <p className="subtitle is-5">Attributes</p>
                    <p className="help mb-2">
                        <code>id</code>, <code>name</code>, <code>title</code> (hover the field), <code>placeholder</code> and{" "}
                        <code>className</code>, which adds the tinted background here. <code>required</code> and <code>autoComplete</code>{" "}
                        go to the input as is, <code>ref</code> points at it. <code>data</code> sets the <code>data-test-id</code> and
                        <code>data-source</code> attributes of the input
                    </p>
                    <MaskInput
                        id="user-phone"
                        name="user-phone"
                        title="Phone number"
                        placeholder="Phone number"
                        autoComplete="tel"
                        required
                        className="has-background-warning-light"
                        data={{ "test-id": "mask-input-demo", source: "examples" }}
                        mask={PHONE_MASK}
                    />
                    <p className="help mt-2">
                        Without <code>name</code> the id of the field is used; without <code>id</code> a stable generated one
                    </p>
                </div>

                {/* Events */}
                <div className="box">
                    <p className="subtitle is-5">Events</p>
                    <p className="help mb-2">
                        <code>onBlur</code>, <code>onKeyDown</code> and <code>onKeyUp</code>: type in the field and leave it
                    </p>
                    <MaskInput
                        mask={PHONE_MASK}
                        placeholder="Type something and blur"
                        onBlur={() => countEvent("blur")}
                        onKeyDown={() => countEvent("keyDown")}
                        onKeyUp={() => countEvent("keyUp")}
                    />
                    <p className="help mt-2">
                        blur: <strong>{events.blur}</strong>, key down: <strong>{events.keyDown}</strong>, key up:{" "}
                        <strong>{events.keyUp}</strong>
                    </p>
                </div>

                {/* Addons */}
                <div className="box">
                    <p className="subtitle is-5">Addons</p>
                    <div className="columns is-multiline">
                        <div className="column is-6">
                            <MaskInput mask={PHONE_MASK} placeholder="Left icon addon" addonLeft={ICON("telephone")} />
                        </div>
                        <div className="column is-6">
                            <MaskInput mask="AA-9999" placeholder="Right text addon" addonRight={TEXT("+1")} />
                        </div>
                        <div className="column is-12">
                            <MaskInput
                                mask={CARD_MASK}
                                placeholder="Card number"
                                addonLeft={ICON("credit-card")}
                                addonRight={BTN("Pay", () => {})}
                            />
                        </div>
                    </div>
                </div>

                {/* Clearable */}
                <div className="box">
                    <p className="subtitle is-5">Clearable</p>
                    <p className="help mb-2">
                        <code>clearable</code> shows the clear button while the field has a value (not in the readonly and disabled states).
                        Hover the second button to see its <code>clearTitle</code>. The button is a real button: it is reached with{" "}
                        <kbd>Tab</kbd>, and a click on it keeps the focus in the field
                    </p>
                    <div className="columns">
                        <div className="column is-6">
                            <MaskInput mask={PHONE_MASK} defaultValue="5551234567" clearable />
                        </div>
                        <div className="column is-6">
                            <MaskInput mask={PHONE_MASK} defaultValue="5551234567" clearable clearTitle="Clear the phone number" />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default MaskInputExamples;
