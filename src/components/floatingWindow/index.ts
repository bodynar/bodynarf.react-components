import FloatingWindow from "./component";
import FloatingWindowBody from "./components/body";
import FloatingWindowClose from "./components/close";
import FloatingWindowHeader from "./components/header";

export * from "./types";

export default Object.assign(FloatingWindow, {
    Header: FloatingWindowHeader,
    Body: FloatingWindowBody,
    Close: FloatingWindowClose,
});
