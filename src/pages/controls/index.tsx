import { MenuItem } from "../routing";

import AutoComplete from "./autoComplete";
import ColorPicker from "./colorPicker";
import Checkbox from "./checkbox";
import DateInput from "./dateInput";
import Text from "./text";
import Multiline from "./multiline";
import Number from "./number";
import OtpInput from "./otpInput";
import Password from "./password";
import Switch from "./switch";
import Slider from "./slider";
import RadioGroup from "./radioGroup";
import TimePicker from "./timePicker";

import ExamplePage from "@app/sharedComponents/examplePage";
import MaskInputExample from "./maskInput/example";
import maskInputSource from "./maskInput/example.tsx?raw";

const controls: MenuItem = {
    name: "control-group",
    caption: "Controls",
    path: "/controls",
    icon: "bi-sliders",
    description: "Fields of a form: text, number, date, time, color, check box, slider",
    keywords: ["form field"],
    children: [
        {
            path: "/controls/maskInput",
            caption: "Mask Input",
            description: "Text field with a token mask and raw value",
            component: (
                <ExamplePage
                    name="MaskInput"
                    caption="Four-digit code"
                    description="Each 9 accepts a digit. The hyphen is a literal. Compare the formatted text with the raw digits below. Use defaultValue for local edits or value and onValueChange for controlled text."
                    example={MaskInputExample}
                    source={maskInputSource}
                />
            ),
            createVersion: "2.0",
        },
        {
            path: "/controls/color",
            caption: "Color Picker",
            description: "RGB color picker with a preview button on the left or right, sizes",
            keywords: ["colorpicker", "colour", "swatch"],
            component: <ColorPicker />,
            createVersion: "1.7",
        },
        {
            path: "/controls/checkbox",
            caption: "Checkbox",
            description: "Boolean flag input with an indeterminate dash, Bulma colors and sizes",
            component: <Checkbox />,
            createVersion: "1.3",
            previousUpdates: ["1.14"],
            updateVersion: "2.0",
        },
        {
            path: "/controls/text",
            caption: "Text",
            description: "Single-line text input with addons, loading state and Bulma colors",
            keywords: ["textbox", "textfield", "text field", "input"],
            component: <Text />,
            createVersion: "0.1",
            previousUpdates: ["1.16"],
            updateVersion: "2.0",
        },
        {
            path: "/controls/multiline",
            caption: "Multiline",
            description: "Textarea for multi-line text with row count, resize lock and addons",
            keywords: ["input", "fixed"],
            component: <Multiline />,
            createVersion: "0.1",
            updateVersion: "1.16",
        },
        {
            path: "/controls/number",
            caption: "Number",
            description: "Numeric input with a stepper, optional reset to default on blur, addons",
            keywords: ["integer", "input"],
            component: <Number />,
            createVersion: "1.4",
            updateVersion: "1.16",
        },
        {
            path: "/controls/password",
            caption: "Password",
            description: "Masked password input with a show or hide toggle and addons",
            keywords: ["input"],
            component: <Password />,
            createVersion: "1.4",
            updateVersion: "1.16",
        },
        {
            path: "/controls/switch",
            caption: "Switch",
            description: "On and off toggle with rounded, outlined, thin and RTL styles",
            component: <Switch />,
            createVersion: "1.14",
        },
        {
            path: "/controls/slider",
            caption: "Slider",
            description: "Range slider with min, max and step, value tooltip, vertical mode",
            component: <Slider />,
            createVersion: "1.14",
            updateVersion: "1.15",
        },
        {
            path: "/controls/radioGroup",
            caption: "Radio Group",
            description: "Single choice from a list of items, horizontal or vertical, Bulma colors",
            keywords: ["radiogroup"],
            component: <RadioGroup />,
            createVersion: "1.14",
            updateVersion: "1.15",
        },
        {
            path: "/controls/timePicker",
            caption: "Time Picker",
            description: "Time input masked as hh:mm or a picker popover, with seconds and AM/PM",
            keywords: ["timepicker", "clock"],
            component: <TimePicker />,
            createVersion: "1.14",
            updateVersion: "1.16",
        },
        {
            path: "/controls/autoComplete",
            caption: "Auto Complete",
            description: "Text input with dropdown suggestions, local items or async onSearch",
            keywords: ["autocomplete", "combobox", "typeahead", "input"],
            component: <AutoComplete />,
            createVersion: "1.15",
            previousUpdates: ["1.16"],
            updateVersion: "2.0",
        },
        {
            path: "/controls/dateInput",
            caption: "Date Input",
            description: "Masked date input with Calendar popover, configurable format and locale",
            keywords: ["dateinput", "datepicker"],
            component: <DateInput />,
            createVersion: "1.15",
            previousUpdates: ["1.16"],
            updateVersion: "2.0",
        },
        {
            path: "/controls/otpInput",
            caption: "OTP Input",
            description: "One-time password or PIN as single-character cells, custom length and masking",
            keywords: ["otpinput"],
            component: <OtpInput />,
            createVersion: "1.15",
            updateVersion: "1.16",
        },
    ].sort((x, y) => x.caption.localeCompare(y.caption))
};

export default controls;
