import { Component } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default class FYPErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.warn("FYP error boundary caught", error, info?.componentStack);
  }

  reset = () => {
    this.setState({ error: null });
  };

  render() {
    if (this.state.error) {
      return (
        <View style={styles.root}>
          <Text style={styles.title}>Something went wrong</Text>
          <Text style={styles.msg} numberOfLines={4}>
            {this.state.error?.message || "Unknown error"}
          </Text>
          <Pressable
            onPress={this.reset}
            style={styles.btn}
            accessibilityRole="button"
            accessibilityLabel="Retry loading FYP"
            hitSlop={12}
          >
            <Text style={styles.btnText}>Try again</Text>
          </Pressable>
        </View>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#0d1120",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 12,
  },
  title: { color: "#fff", fontSize: 20, fontWeight: "800" },
  msg: { color: "#cdd5ff", fontSize: 14, textAlign: "center" },
  btn: {
    marginTop: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: "#2a3158",
    minHeight: 44,
    minWidth: 120,
    alignItems: "center",
    justifyContent: "center",
  },
  btnText: { color: "#fff", fontWeight: "700" },
});
