import { type ReactNode, useId } from "react";
import { useLocation, useNavigate } from "react-router";
import styles from "./styles.module.scss";

type Panels = { documentation: ReactNode; api?: ReactNode; sandbox?: ReactNode };
const names = { documentation: "Documentation", api: "API", sandbox: "Sandbox" };

const DocumentTabs = ({ documentation, api, sandbox }: Panels) => {
    const { pathname, search, hash } = useLocation();
    const navigate = useNavigate();
    const id = useId();
    const panels = { documentation, api, sandbox };
    const tabs = (Object.keys(names) as Array<keyof Panels>).filter((key) => panels[key] != null);
    if (!tabs.length) return null;
    const requested = new URLSearchParams(search).get("tab");
    const active = (!hash && tabs.find((key) => key === requested)) || tabs[0];

    const select = (key: keyof Panels) => {
        if (key !== active) {
            navigate({ pathname, search: key === "documentation" ? "" : "?tab=" + key });
        }
        document.getElementById(id + key)?.focus();
    };

    if (tabs.length === 1) {
        return panels[active];
    }

    return (
        <>
            <div
                className={styles.tabs}
                role="tablist"
                aria-label="Component reference"
                onKeyDown={(event) => {
                    const index = tabs.indexOf(active);
                    const target = new Map([
                        ["ArrowRight", (index + 1) % tabs.length],
                        ["ArrowLeft", (index + tabs.length - 1) % tabs.length],
                        ["Home", 0],
                        ["End", tabs.length - 1]
                    ]).get(event.key);
                    if (target != null) {
                        event.preventDefault();
                        select(tabs[target]);
                    }
                }}
            >
                {tabs.map((key) => (
                    <button
                        key={key}
                        type="button"
                        role="tab"
                        id={id + key}
                        aria-controls={id + key + "-panel"}
                        aria-selected={active === key}
                        tabIndex={active === key ? 0 : -1}
                        onClick={() => select(key)}
                    >
                        {names[key]}
                    </button>
                ))}
            </div>
            {tabs.map((key) => (
                <div
                    key={key}
                    id={id + key + "-panel"}
                    role="tabpanel"
                    aria-labelledby={id + key}
                    hidden={key !== active}
                    tabIndex={0}
                >
                    {key === active ? panels[key] : null}
                </div>
            ))}
        </>
    );
};

export default DocumentTabs;
