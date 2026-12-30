// Expo SDK 54's native projects resolve the app entry as ./index. The old
// expo/AppEntry.js indirection is gone, so registration happens here.
import { registerRootComponent } from "expo";

// The app wrapped in its error boundary - see src/components/common/AppErrorBoundary.tsx.
import App from "./src/AppRoot";
import { registerBackgroundPushHandler } from "./src/services/pushNotifications";

// Firebase needs this set before the app renders, for messages that arrive in the background.
registerBackgroundPushHandler();

registerRootComponent(App);
