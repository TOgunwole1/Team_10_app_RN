import FYPErrorBoundary from "../src/screens/fyp/FYPErrorBoundary";
import FYPScreen from "../src/screens/fyp/FYPScreen";

export default function FYPRoute() {
  return (
    <FYPErrorBoundary>
      <FYPScreen />
    </FYPErrorBoundary>
  );
}
