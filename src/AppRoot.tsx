import React from "react";
import App from "../App";
import AppErrorBoundary, { installGlobalErrorHandler } from "@/components/common/AppErrorBoundary";

// Installed before the first render, so an error during start-up is shown as well.
installGlobalErrorHandler();

/** The app inside the error boundary: a drawing error shows a message instead of closing the app. */
export default function AppRoot() {
  return (
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  );
}
