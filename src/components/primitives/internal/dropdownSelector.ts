/** Quote the field id as a CSS string, including quotes, backslashes and line breaks. */
export const dropdownSelector = (id: string): string => {
    const escaped = id.replace(/["\\\n\r\f]/g, (char) => "\\" + char.charCodeAt(0).toString(16) + " ");

    return `[data-dropdown-id="${escaped}"]`;
};
