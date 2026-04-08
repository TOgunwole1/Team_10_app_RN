import { render } from '@testing-library/react-native';
import React from 'react';
import LoginScreen from '../src/screens/auth/LoginScreen';

// 1. MOCK NATIVE LIBRARIES (Prevents crashes in Node environment)
jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: jest.fn(), push: jest.fn() }),
}));

jest.mock('expo-linear-gradient', () => {
  const { View } = require('react-native');
  return { LinearGradient: ({ children }) => <View>{children}</View> };
});

jest.mock('react-native-safe-area-context', () => {
  const { View } = require('react-native');
  return {
    SafeAreaProvider: ({ children }) => children,
    SafeAreaView: ({ children }) => <View>{children}</View>,
    useSafeAreaInsets: () => ({ top: 0, left: 0, right: 0, bottom: 0 }),
  };
});

// Add this with your other mocks
jest.mock('@expo/vector-icons', () => {
  const { View } = require('react-native');
  return {
    // This turns every icon into a simple View that won't trigger state updates
    Ionicons: (props) => <View {...props} testID={`icon-${props.name}`} />,
    // If you use other sets like FontAwesome, add them here too
  };
});

// 2. MOCK CUSTOM COMPONENTS (Simplifies the snapshot)
jest.mock('../src/components/Logo', () => {
  const { View } = require('react-native');
  return () => <View testID="mock-logo" />;
});

jest.mock('../src/components/auth/GradientButton', () => {
  const { View, Text } = require('react-native');
  return (props) => (
    <View testID="mock-button">
      <Text>{props.label}</Text>
    </View>
  );
});

describe('LoginScreen UI', () => {
  it('renders correctly and generates a valid snapshot', () => {
    // render() is more powerful than renderer.create()
    const { toJSON } = render(<LoginScreen />);
    const tree = toJSON();

    // Verification check
    if (!tree) {
      console.error("Snapshot is STILL null. Check React version compatibility.");
    } else {
      console.log("SUCCESS! Snapshot generated.");
    }

    expect(tree).not.toBeNull();
    expect(tree).toMatchSnapshot();
  });
});