import assert from "node:assert/strict";
export const pilot = {
    Button: "components/button",
    Color: "controls/color",
    Dropdown: "components/dropdown",
    ModalWrapper: "components/modalWrapper",
    ComplexTable: "components/complexTable"
};

export async function exercise(root, id, changed = false) {
    switch (id) {
        case "Button":
            await root.getByRole("button", { name: changed ? "Publish" : "Save" }).click();
            break;
        case "Color": {
            const picker = root.locator("input[type=color]");
            assert.equal(await picker.inputValue(), changed ? "#336699" : "#007678");
            await picker.fill("#ff8800");
            assert.equal(await picker.inputValue(), "#ff8800");
            break;
        }
        case "Dropdown":
            await root.getByText(changed ? "Select city" : "Choose an item", { exact: true }).click();
            await root.getByRole("option", { name: "Ada", exact: true }).click();
            await root.locator(".bbr-dropdown__label").filter({ hasText: /^Ada$/ }).waitFor();
            break;
        case "ModalWrapper":
            await root.getByText("Open dialog").click();
            await root.getByRole("dialog", { name: changed ? "New task" : "Project" }).waitFor();
            await root.getByText("Close", { exact: true }).click();
            await root.getByRole("dialog").waitFor({ state: "detached" });
            break;
        case "ComplexTable":
            await root.getByText("Ada").waitFor();
            await root.getByText("2", { exact: true }).click();
            await root.getByText(changed ? "Bob" : "Eve").waitFor();
            await root.getByText("Ada").waitFor({ state: "detached" });
            break;
        default:
            throw Error(id);
    }
}
