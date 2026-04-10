import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import React from 'react';
import LoginScreen from '../../src/screens/auth/LoginScreen';

// 1. NATIVE MODULE SHIMS (Essential for the "Real" components to render)
const mockReplace = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ 
    replace: mockReplace, 
    push: jest.fn() 
  }),
}));

// Shim for Gradient - allows children to render without native binaries
jest.mock('expo-linear-gradient', () => ({
  LinearGradient: ({ children }) => <>{children}</>,
}));

// Shim for Safe Area - prevents layout-related crashes
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: ({ children }) => children,
  SafeAreaView: ({ children }) => <>{children}</>,
  useSafeAreaInsets: () => ({ top: 0, left: 0, right: 0, bottom: 0 }),
}));

// Shim for Icons - simple render to avoid 'act' warnings with font loading
jest.mock('@expo/vector-icons', () => ({
  Ionicons: () => null,
}));

// 2. MOCK CUSTOM COMPONENTS (Simplifies the snapshot)
jest.mock('../src/components/Logo', () => {
  const { View } = require('react-native');
  return () => <View testID="mock-logo" />;
});

jest.mock('../src/context/AuthContext', () => ({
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

jest.mock('../src/components/auth/GradientButton', () => {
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
  
  // Elements found by text/placeholder as a user would find them
  const emailInput = screen.getByPlaceholderText(/email address/i);
  const passwordInput = screen.getByPlaceholderText(/password/i);
  const roleDropdown = screen.getByText(/select your role/i);
  
  // The button found by testID (linked to your GradientButton change)
  const loginButton = screen.getByTestId('login-button'); 

  return {
    ...utils,
    loginButton,
    emailInput,
    passwordInput,
    roleDropdown,
  };
};

// 3. THE TEST SUITE
describe('LoginScreen Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // 1. Snapshot Test
  it('renders correctly and matches snapshot', () => {
    const { toJSON } = setup();
    expect(toJSON()).toMatchSnapshot();
  });

  // 2. Interaction Tests
  it('opens and selects from the role menu', () => {
    const { roleDropdown } = setup();
    
    // Check initial state
    expect(screen.queryByText("Customer")).toBeNull();

    // Trigger Modal
    fireEvent.press(roleDropdown);

    // Select Option
    const option = screen.getByText("Customer");
    fireEvent.press(option);

    // Verify selection is displayed on the main screen
    expect(screen.getByText("Customer")).toBeTruthy();
  });

  it('enables the login button only when the form is fully filled', () => {
    const { emailInput, passwordInput, roleDropdown, loginButton } = setup();

    // 1. Initial state (isFormFilled useMemo should be false)
    // Note: We check accessibilityState for real Pressable components
    expect(loginButton.props.accessibilityState.disabled).toBe(true);

    // 2. Partial fill: Email only
    fireEvent.changeText(emailInput, 'thang@arlington.edu');
    expect(loginButton.props.accessibilityState.disabled).toBe(true);

    // 3. Partial fill: Email + Password
    fireEvent.changeText(passwordInput, 'securePass123');
    expect(loginButton.props.accessibilityState.disabled).toBe(true);

    // 4. Complete fill: Email + Password + Role
    fireEvent.press(roleDropdown);
    fireEvent.press(screen.getByText("Customer"));

    // 5. Final assertion: Button should now be enabled
    expect(loginButton.props.accessibilityState.disabled).toBe(false);
  });

  it('navigates to /home after successful customer login animation', async () => {
    const { emailInput, passwordInput, roleDropdown, loginButton } = setup();

    // Fill form
    fireEvent.changeText(emailInput, 'user@test.com');
    fireEvent.changeText(passwordInput, 'password123');
    fireEvent.press(roleDropdown);
    fireEvent.press(screen.getByText("Customer"));

    // Trigger Login (starts 450ms animation)
    fireEvent.press(loginButton);

    // Use waitFor to handle the animation time and the navigation act()
    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith({
        pathname: "/home",
        params: { role: "Customer" }
      });
    }, { timeout: 700 });
  });

  it('navigates to admin dashboard when Admin role is selected', async () => {
    const { emailInput, passwordInput, roleDropdown, loginButton } = setup();

    fireEvent.changeText(emailInput, 'admin@test.com');
    fireEvent.changeText(passwordInput, 'admin123');

    fireEvent.press(roleDropdown);
    fireEvent.press(screen.getByText("Admin"));

    fireEvent.press(loginButton);

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith({
        pathname: "/admin/dashboard",
        params: { role: "Admin" }
      });
    }, { timeout: 700 });
  });
});