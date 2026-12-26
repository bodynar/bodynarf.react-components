// The file exports the map of the previews, not one component: fast refresh does not apply to it
/* eslint-disable react-refresh/only-export-components */
import { FC } from "react";
import MaskInputExample from "./maskInput/example";

import { AutoCompleteItem, ElementPosition, InputAddon, RadioItem } from "@bodynarf/react.components";

import OtpInput from "@bodynarf/react.components/components/otpInput";
import AutoComplete from "@bodynarf/react.components/components/primitives/autoComplete";
import Checkbox from "@bodynarf/react.components/components/primitives/checkbox";
import ColorPicker from "@bodynarf/react.components/components/primitives/color";
import DateInput from "@bodynarf/react.components/components/primitives/dateInput";
import Multiline from "@bodynarf/react.components/components/primitives/multiline";
import NumberInput from "@bodynarf/react.components/components/primitives/number";
import Password from "@bodynarf/react.components/components/primitives/password";
import RadioGroup from "@bodynarf/react.components/components/primitives/radioGroup";
import Slider from "@bodynarf/react.components/components/primitives/slider";
import Switch from "@bodynarf/react.components/components/primitives/switch";
import Text from "@bodynarf/react.components/components/primitives/text";
import TimePicker from "@bodynarf/react.components/components/primitives/timePicker";

import Scaled from "@app/pages/section/scaled";

import styles from "./previews.module.scss";

const noop = () => undefined;

const cityPlaceholder = "City";
const cityPrefix = "San";
const cities: Array<AutoCompleteItem> = [
    { id: "san-francisco", label: "San Francisco" },
    { id: "san-diego", label: "San Diego" },
    { id: "san-jose", label: "San Jose" },
];

/** Text input with a typed prefix and the list of suggestions under it; the list is markup on the bbr-* classes */
const AutoCompletePreview: FC = () => (
    <Scaled factor={0.85}>
        <div className={styles.autoComplete}>
            <AutoComplete name="preview-city" placeholder={cityPlaceholder} defaultValue={cityPrefix} items={cities} />
            <div className={`bbr-autocomplete__dropdown ${styles["autoComplete__dropdown"]}`} role="listbox">
                {cities.map(city => (
                    <div key={city.id} role="option" aria-selected={false} className="bbr-autocomplete__item">
                        {city.label}
                    </div>
                ))}
            </div>
        </div>
    </Scaled>
);

const emailUpdates = { caption: "Email updates" };
const weeklyDigest = { caption: "Weekly digest" };
const betaFeatures = { caption: "Beta features" };

/** Three check boxes: checked, unchecked and indeterminate */
const CheckboxPreview: FC = () => (
    <div className={styles.checkbox}>
        <Checkbox name="preview-checkbox-email" label={emailUpdates} checked />
        <Checkbox name="preview-checkbox-digest" label={weeklyDigest} checked={false} />
        <Checkbox name="preview-checkbox-beta" label={betaFeatures} checked={false} indeterminate />
    </div>
);

const brandColorLabel = { caption: "Brand color", horizontal: false };
const brandColor = { red: 66, green: 214, blue: 215 };

/** Color picker with the swatch and the hex code on its preview button */
const ColorPickerPreview: FC = () => (
    <div className={styles.colorPicker}>
        <ColorPicker
            name="preview-brand-color"
            label={brandColorLabel}
            defaultValue={brandColor}
            preview={{ position: ElementPosition.Right }}
        />
    </div>
);

const deadlineLabel = { caption: "Deadline", horizontal: false };
const deadline = new Date(2026, 11, 22);
const calendarAddon: InputAddon = { type: "button", icon: { name: "calendar-event" }, onClick: noop };

/** Date input with a masked date and a calendar button addon */
const DateInputPreview: FC = () => (
    <div className={styles.dateInput}>
        <DateInput
            name="preview-deadline"
            label={deadlineLabel}
            defaultValue={deadline}
            addonRight={calendarAddon}
        />
    </div>
);

const commentLabel = { caption: "Comment", horizontal: false };
const comment = "The release notes are ready for review.";

/** Multiline input with two lines of text and no resize handle */
const MultilinePreview: FC = () => (
    <div className={styles.multiline}>
        <Multiline
            name="preview-comment"
            label={commentLabel}
            rows={3}
            fixed
            defaultValue={comment}
        />
    </div>
);

const quantityLabel = { caption: "Quantity", horizontal: false };
const minusAddon: InputAddon = { type: "button", icon: { name: "dash" }, onClick: noop };
const plusAddon: InputAddon = { type: "button", icon: { name: "plus" }, onClick: noop };

/** Number input between a minus and a plus button addon */
const NumberPreview: FC = () => (
    <div className={styles.number}>
        <NumberInput
            name="preview-quantity"
            label={quantityLabel}
            defaultValue={42}
            addonLeft={minusAddon}
            addonRight={plusAddon}
        />
    </div>
);

const code = "4821";
const codeLength = 6;

/** One-time code with four of six cells filled */
const OtpInputPreview: FC = () => (
    <Scaled factor={0.9}>
        <OtpInput value={code} length={codeLength} onChange={noop} />
    </Scaled>
);

const passwordLabel = { caption: "Password", horizontal: false };
const password = "Tr0ub4dor&3";

/** Password input with masked dots and the show-or-hide icon */
const PasswordPreview: FC = () => (
    <div className={styles.password}>
        <Password
            name="preview-password"
            label={passwordLabel}
            defaultValue={password}
            canShowPassword
        />
    </div>
);

const shippingItems: Array<RadioItem> = [
    { id: "standard", value: "standard", displayValue: "Standard delivery" },
    { id: "express", value: "express", displayValue: "Express delivery" },
    { id: "pickup", value: "pickup", displayValue: "Store pickup" },
];
const chosenShipping = "express";

/** Radio group of three items with one chosen */
const RadioGroupPreview: FC = () => (
    <div className={styles.radioGroup}>
        <RadioGroup name="preview-shipping" items={shippingItems} value={chosenShipping} />
    </div>
);

const percent = (value: number) => `${value}%`;

/** Slider at 60 with the value bubble and the min and max labels */
const SliderPreview: FC = () => (
    <div className={styles.slider}>
        <Slider name="preview-volume" defaultValue={60} showValue showMinMax valueFormatter={percent} />
    </div>
);

/** Three switches: on, off and a rounded one on */
const SwitchPreview: FC = () => (
    <div className={styles.switch}>
        <Switch name="preview-switch-email" label={emailUpdates} defaultValue />
        <Switch name="preview-switch-digest" label={weeklyDigest} />
        <Switch name="preview-switch-beta" label={betaFeatures} defaultValue rounded />
    </div>
);

const fullNameLabel = { caption: "Full name", horizontal: false };
const fullName = "Ada Lovelace";

/** Text input with a label and a typed value */
const TextPreview: FC = () => (
    <div className={styles.text}>
        <Text name="preview-full-name" label={fullNameLabel} defaultValue={fullName} />
    </div>
);

const startsAtLabel = { caption: "Starts at", horizontal: false };
const startsAt = { hours: 9, minutes: 30 };

/** Time input with a value and the AM/PM toggle */
const TimePickerPreview: FC = () => (
    <div className={styles.timePicker}>
        <TimePicker name="preview-starts-at" label={startsAtLabel} defaultValue={startsAt} use12Hours />
    </div>
);

const previews: Readonly<Record<string, FC>> = {
    "/controls/maskInput": MaskInputExample,
    "/controls/autoComplete": AutoCompletePreview,
    "/controls/checkbox": CheckboxPreview,
    "/controls/color": ColorPickerPreview,
    "/controls/dateInput": DateInputPreview,
    "/controls/multiline": MultilinePreview,
    "/controls/number": NumberPreview,
    "/controls/otpInput": OtpInputPreview,
    "/controls/password": PasswordPreview,
    "/controls/radioGroup": RadioGroupPreview,
    "/controls/slider": SliderPreview,
    "/controls/switch": SwitchPreview,
    "/controls/text": TextPreview,
    "/controls/timePicker": TimePickerPreview,
};

export default previews;
