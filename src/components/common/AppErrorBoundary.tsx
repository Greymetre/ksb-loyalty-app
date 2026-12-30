import React from "react";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

/**
 * Keeps a JavaScript error from closing the app without a word.
 *
 * Two kinds of error end a release build silently: one thrown while a screen is drawn
 * (caught by the boundary below) and one thrown anywhere else, such as inside a button's
 * handler (caught by the global handler). Both now show what went wrong, so a person can
 * send a screenshot of the message instead of only reporting that the app closed.
 *
 * System fonts and plain colours only: this has to work even when the error came from
 * the app's own theme or fonts.
 */

const describe = (error: unknown) => {
  if (error instanceof Error) return `${error.name}: ${error.message}`;
  return String(error ?? "Unknown error");
};

/** The first app frames of the stack, enough to find the line without filling the screen. */
const shortStack = (error: unknown) =>
  error instanceof Error && error.stack ? error.stack.split("\n").slice(0, 6).join("\n") : "";

type ErrorUtilsShape = {
  getGlobalHandler: () => (error: unknown, isFatal?: boolean) => void;
  setGlobalHandler: (handler: (error: unknown, isFatal?: boolean) => void) => void;
};

let installed = false;

/**
 * Errors outside drawing. A fatal one would otherwise end the app at once; it is shown
 * first, and the person chooses to carry on (the screen usually still works) or to close.
 * Non-fatal ones go to the default handler unchanged.
 */
export function installGlobalErrorHandler() {
  const errorUtils = (globalThis as unknown as { ErrorUtils?: ErrorUtilsShape }).ErrorUtils;
  if (installed || !errorUtils) return;
  installed = true;
  const defaultHandler = errorUtils.getGlobalHandler();
  let showing = false;
  errorUtils.setGlobalHandler((error, isFatal) => {
    if (!isFatal || __DEV__) return defaultHandler(error, isFatal);
    if (showing) return;
    showing = true;
    Alert.alert(
      "Something went wrong",
      `${describe(error)}\n\nPlease take a screenshot of this message and share it with the support team.`,
      [
        { text: "Continue", onPress: () => { showing = false; } },
        { text: "Close app", style: "destructive", onPress: () => defaultHandler(error, true) },
      ],
      { cancelable: false },
    );
  });
}

type State = { error: unknown };

export default class AppErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: unknown): State {
    return { error: error ?? new Error("Unknown error") };
  }

  componentDidCatch(error: unknown) {
    console.error("[AppErrorBoundary]", error);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <View style={s.root}>
        <ScrollView contentContainerStyle={s.content}>
          <Text style={s.title}>Something went wrong</Text>
          <Text style={s.text}>
            The screen could not be shown. Please take a screenshot of this message and share it with the support
            team, then tap Try again.
          </Text>
          <View style={s.box}>
            <Text style={s.error} selectable>{describe(error)}</Text>
            {shortStack(error) ? <Text style={s.stack} selectable>{shortStack(error)}</Text> : null}
          </View>
          <Text style={s.meta}>{Platform.OS === "ios" ? "iOS" : "Android"} {String(Platform.Version)}</Text>
          <Pressable style={s.button} onPress={() => this.setState({ error: null })}>
            <Text style={s.buttonText}>Try again</Text>
          </Pressable>
        </ScrollView>
      </View>
    );
  }
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#f5f8fc" },
  content: { flexGrow: 1, justifyContent: "center", padding: 24, paddingTop: 80 },
  title: { fontSize: 22, fontWeight: "800", color: "#0b2545", textAlign: "center" },
  text: { fontSize: 14, color: "#4a5b70", textAlign: "center", marginTop: 10, lineHeight: 20 },
  box: { marginTop: 20, padding: 14, borderRadius: 14, backgroundColor: "#fff", borderWidth: 1, borderColor: "#d5e0eb" },
  error: { fontSize: 13, fontWeight: "700", color: "#b42318" },
  stack: { fontSize: 10, color: "#6b7a8c", marginTop: 8 },
  meta: { fontSize: 11, color: "#8c99a8", textAlign: "center", marginTop: 10 },
  button: { marginTop: 24, height: 52, borderRadius: 16, backgroundColor: "#1565c0", alignItems: "center", justifyContent: "center" },
  buttonText: { color: "#fff", fontSize: 15, fontWeight: "800" },
});
