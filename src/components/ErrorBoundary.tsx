import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F7F5F1] px-6 text-center">
          <div className="max-w-md bg-white border border-[#E5DFD6] p-8 space-y-4">
            <h1 className="font-serif text-3xl text-[#231F1D]">
              Unable to load section
            </h1>
            <p className="text-sm text-[#4A433E]">
              Please refresh the page to continue. If you are signing in as a church administrator, verify you are using an authorized church email.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white bg-[#A07850] hover:bg-[#85613E] rounded-full cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
