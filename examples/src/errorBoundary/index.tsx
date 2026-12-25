import { Component, ErrorInfo, ReactNode } from "react";

type Props = {
    children: ReactNode;
};

type State = {
    error: Error | undefined;
};

/** Keeps an error of one demo page inside its route: the message stands in place of the page, the menu keeps working */
class ErrorBoundary extends Component<Props, State> {
    static getDerivedStateFromError(error: unknown): State {
        return { error: error instanceof Error ? error : new Error(typeof error === "string" ? error : "Unknown error") };
    }

    constructor(props: Props) {
        super(props);
        this.state = { error: undefined };
    }

    componentDidCatch(error: unknown, info: ErrorInfo): void {
        console.error("The demo page has failed", error, info.componentStack);
    }

    render(): ReactNode {
        const { error } = this.state;
        const { children } = this.props;

        if (error === undefined) {
            return children;
        }

        return (
            <section className="section">
                <div className="container">
                    <h1 className="title is-3">The demo page has failed</h1>
                    <div className="notification is-danger is-light" role="alert">
                        <p className="mb-2">{error.message}</p>
                        <button type="button" className="button is-small is-danger" onClick={() => this.setState({ error: undefined })}>
                            Try again
                        </button>
                    </div>
                </div>
            </section>
        );
    }
}

export default ErrorBoundary;
