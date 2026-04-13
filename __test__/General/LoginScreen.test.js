import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import React from 'react';
import LoginScreen from '../../src/screens/auth/LoginScreen';

// 1. MOCK NATIVE LIBRARIES (Prevents crashes in Node environment)
const mockUseRouter = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: mockUseRouter, push: mockUseRouter }),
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
jest.mock('../../src/components/Logo', () => {
  const { View } = require('react-native');
  return () => <View testID="mock-logo" />;
});

jest.mock('../../src/context/AuthContext', () => ({
  useAuth: () => ({
    user: null,
    loading: false,
    isAuthenticated: false,
    signInWithEmail: jest.fn().mockResolvedValue({ role: 'customer' }),
    signInWithGoogle: jest.fn(),
    signUpWithEmail: jest.fn(),
    signOut: jest.fn(),
    refresh: jest.fn(),
  }),
  AuthProvider: ({ children }) => children,
}));

jest.mock('../../src/components/auth/GradientButton', () => {
  const { View, Text } = require('react-native');
  return (props) => (
    <View testID="mock-button">
      <Text>{props.label}</Text>
    </View>
  );
});

// Setup function to render the component and return commonly used elements
// 2. THE SETUP HELPER
const setup = () => {
  const utils = render(<LoginScreen />);
  
  // Pre-find elements using regex (flexible for case sensitivity)
  const emailInput = screen.queryByPlaceholderText(/email/i);
  const passwordInput = screen.queryByPlaceholderText(/password/i);
  const loginButton = screen.queryByText(/log in/i);
  const roleDropdown = screen.queryByText(/select your role/i);

  return {
    ...utils,
    emailInput,
    passwordInput,
    loginButton,
    roleDropdown,
  };
};

describe('LoginScreen', () => {
  beforeEach(() => {
    mockUseRouter.mockClear();
  });

  // --- 1. SNAPSHOT TEST ---
  it('renders correctly and generates a valid snapshot', () => {
    const { toJSON } = setup();
    const tree = toJSON();

    expect(tree).not.toBeNull();
    expect(tree).toMatchSnapshot();
  });

  // --- 2. INTERACTION TESTS - VALIDATION ERRORS ---
  it('shows role selection error when no role is selected', () => {
    const { loginButton } = setup();
    fireEvent.press(loginButton);
    expect(screen.getByText(/role is required/i)).toBeTruthy();
  });

  it('opens the role menu when clicked', () => {
    const { roleDropdown } = setup();
    
    // Initially, the menu option should be hidden
    expect(screen.queryByText("Customer")).toBeNull();

    fireEvent.press(roleDropdown);

    // Now the menu option should be visible
    expect(screen.getByText("Customer")).toBeTruthy();
  });

  it('shows validation error for an invalid email', () => {
    const { emailInput, loginButton } = setup();

    fireEvent.changeText(emailInput, 'thang@gmail');
    fireEvent.press(loginButton);

    expect(screen.getByText(/enter a valid email address/i)).toBeTruthy();
  });

  it('shows email/password error when both fields are empty', () => {
    const { loginButton } = setup();
    fireEvent.press(loginButton);

    expect(screen.getByText(/email is required/i)).toBeTruthy();
    expect(screen.getByText(/password is required/i)).toBeTruthy();
  });

  it('shows password error when email is valid but password is empty', () => {
    const { emailInput, loginButton } = setup();
    
    fireEvent.changeText(emailInput, 'test@example.com');
    fireEvent.press(loginButton);

    expect(screen.queryByText(/email is required/i)).toBeNull();
    expect(screen.getByText(/password is required/i)).toBeTruthy();
  });

  it('shows email error when password is valid but email is empty', () => {
    const { passwordInput, loginButton } = setup();
    
    fireEvent.changeText(passwordInput, 'SecurePass123');
    fireEvent.press(loginButton);

    expect(screen.queryByText(/password is required/i)).toBeNull();
    expect(screen.getByText(/email is required/i)).toBeTruthy();
  });

  // --- 3. INTERACTION TESTS - SUCCESSFUL LOGIN ---
  it('navigates to /home after successful login animation', async () => {
    const { emailInput, passwordInput, loginButton, roleDropdown } = setup();

    // 1. Selection flow
    fireEvent.press(roleDropdown);
    fireEvent.press(screen.getByText("Customer"));

    // 2. Data entry
    fireEvent.changeText(emailInput, 'thang@team10.com');
    fireEvent.changeText(passwordInput, 'password123');

    // 3. Action
    fireEvent.press(loginButton);

    // 4. Verification (Waiting for the 450ms animation)
    await waitFor(() => {
      expect(mockUseRouter).toHaveBeenCalledWith({
        pathname: "/home",
        params: { role: "Customer" }
      });
    }, { timeout: 1000 });
  });
});