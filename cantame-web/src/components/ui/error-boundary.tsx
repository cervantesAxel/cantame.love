import { Component, type ErrorInfo, type ReactNode } from "react";
import { withTranslation, type WithTranslation } from "react-i18next";
import { Button } from "./button";

type Props = WithTranslation & { children: ReactNode };
type State = { failed: boolean };

class ErrorBoundaryBase extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled render error", error, info.componentStack);
  }

  render() {
    const { t, children } = this.props;
    if (!this.state.failed) return children;
    return (
      <div className="flex min-h-svh items-center justify-center bg-cream p-6">
        <div className="max-w-md text-center">
          <h1 className="font-display text-3xl font-bold text-ink-900">{t("common.crash.title")}</h1>
          <p className="mt-3 text-ink-500">{t("common.crash.description")}</p>
          <Button className="mt-6" onClick={() => window.location.reload()}>
            {t("common.crash.reload")}
          </Button>
        </div>
      </div>
    );
  }
}

// The boundary does not render a server or Error message: nothing technical reaches the screen
export const ErrorBoundary = withTranslation()(ErrorBoundaryBase);
