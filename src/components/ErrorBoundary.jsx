import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, componentStack: "" };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error("MITEATRA render error:", error, info);
    this.setState({ componentStack: info?.componentStack || "" });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F3E9DC] p-6">
          <div className="max-w-xl w-full rounded-3xl border border-[#D9BFA8] bg-[#FFF9F2] p-8 text-center shadow-sm">
            <h1 className="text-2xl font-extrabold text-[#702632]">
              Something went wrong
            </h1>
            <p className="mt-3 text-sm font-semibold text-[#302522]">
              {this.state.error?.message || "An unexpected error occurred while rendering this page."}
            </p>
            {(this.state.error?.stack || this.state.componentStack) && (
              <pre className="mt-4 max-h-48 overflow-auto rounded-xl border border-[#E8D8D0] bg-white p-3 text-left text-[11px] text-[#702632] whitespace-pre-wrap">
                {this.state.error?.stack || this.state.componentStack}
              </pre>
            )}
            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="rounded-full bg-[#702632] px-5 py-2.5 text-sm font-bold text-[#FFF9F2]"
              >
                Reload Page
              </button>
              <a
                href="/"
                className="rounded-full border border-[#702632] px-5 py-2.5 text-sm font-bold text-[#702632]"
              >
                Go Home
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
