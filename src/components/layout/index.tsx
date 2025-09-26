import React, { Suspense } from "react";
import { Outlet } from "react-router";
import Header from "../header";
import Footer from "../footer";

// Loading Component
const LoadingSpinner = () => (
  <div className="flex items-center justify-center min-h-[50vh]">
    <div className="relative">
      <div className="w-12 h-12 border-4 border-gray-800 border-t-pink-600 rounded-full animate-spin"></div>
      <div className="mt-4 text-center">
        <div className="text-pink-600 text-lg font-bold tracking-tight">
          JDTFLIX
        </div>
        <p className="text-gray-400 text-sm mt-1">Loading...</p>
      </div>
    </div>
  </div>
);

// Error Boundary Component (optional)
interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Layout Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-black text-white flex items-center justify-center">
          <div className="text-center max-w-md px-4">
            <div className="text-pink-600 text-2xl font-bold tracking-tight mb-4">
              NETFLIX
            </div>
            <h1 className="text-xl font-semibold mb-2">
              Oops! Something went wrong
            </h1>
            <p className="text-gray-400 mb-4">
              We're having trouble loading this page. Please try refreshing.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="bg-pink-600 hover:bg-pink-700 text-white px-6 py-2 rounded transition-colors"
            >
              Refresh Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const Layout = () => {
  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-black text-white flex flex-col">
        {/* Header - Fixed position */}
        <Header />

        {/* Main Content Area with Suspense */}
        <main className="flex-grow pt-20 lg:pt-24">
          <Suspense fallback={<LoadingSpinner />}>
            <Outlet />
          </Suspense>
        </main>

        {/* Footer */}
        <Footer />
      </div>
    </ErrorBoundary>
  );
};

export default Layout;
