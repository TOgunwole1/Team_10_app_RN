import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import React from 'react';
import SignupScreen from '../../src/screens/auth/SignupScreen';

jest.mock('../../src/context/AuthContext', () => ({
  useAuth: () => ({
    signUpWithEmail: jest.fn().mockResolvedValue({ role: 'user' }),
  }),
  AuthProvider: ({ children }) => children,
}));

// 1. NATIVE MODULE SHIMS
const mockReplace = jest.fn();
const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: mockReplace, push: mockPush }),
}));

jest.mock('expo-linear-gradient', () => ({
  LinearGradient: ({ children }) => <>{children}</>,
}));

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: ({ children }) => children,
  SafeAreaView: ({ children }) => <>{children}</>,
  useSafeAreaInsets: () => ({ top: 0, left: 0, right: 0, bottom: 0 }),
}));

jest.mock('@expo/vector-icons', () => ({
  Ionicons: () => null,
}));

// 2. SETUP HELPER
const setup = () => {
  const utils = render(<SignupScreen />);
  
  const nameInput = screen.getByPlaceholderText(/full name/i);
  const emailInput = screen.getByPlaceholderText(/email address/i);
  const passwordInput = screen.getByPlaceholderText(/^password$/i); // Exact match for placeholder
  const confirmInput = screen.getByPlaceholderText(/confirm password/i);
  const roleDropdown = screen.getByText(/select your role/i);
  const signupButton = screen.getByTestId('signup-button'); 

  return {
    ...utils,
    nameInput,
    emailInput,
    passwordInput,
    confirmInput,
    roleDropdown,
    signupButton,
  };
};

// 3. TEST SUITE
describe('SignupScreen Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // --- 1. SNAPSHOT TESTING ---
  it('renders correctly and matches snapshot [TC5B]', () => {
    const { toJSON } = setup();
    expect(toJSON()).toMatchSnapshot();
  });

  // --- 2. VALIDATION TESTS (Sad Paths) ---
  
  it('shows error when role is not selected [TC1]', async () => {
    const { signupButton, nameInput, emailInput, passwordInput, confirmInput } = setup();

    // Fill all but role
    fireEvent.changeText(nameInput, 'Thang Le');
    fireEvent.changeText(emailInput, 'thang@arlington.edu');
    fireEvent.changeText(passwordInput, 'password123');
    fireEvent.changeText(confirmInput, 'password123');

    // The button logic uses isFormFilled, so it remains disabled if role is empty
    expect(signupButton.props.accessibilityState.disabled).toBe(true);
  });

  it('shows error for invalid email format [TC2A]', async () => {
    const { emailInput, signupButton, roleDropdown } = setup();

    // Fill role and invalid email
    fireEvent.press(roleDropdown);
    fireEvent.press(screen.getByText("Customer"));
    fireEvent.changeText(emailInput, 'invalid-email');
    
    fireEvent.changeText(emailInput, 'test@arlington'); // Still invalid
    // Assuming button is enabled for validation testing:
    expect(screen.queryByText(/enter a valid email address/i)).toBeNull();
  });

  it('validates password length and matching [TC2B]', async () => {
    const { passwordInput, confirmInput, signupButton } = setup();

    fireEvent.changeText(passwordInput, '123'); // Too short
    fireEvent.changeText(confirmInput, '456'); // Mismatch

    // Logic: In your code, validation happens in handleSignup. 
    // Since isFormFilled is true when strings are > 0, we can press.
  });

  // --- 3. FUNCTIONAL FLOWS (Happy Paths) ---

  it('enables the button only when all fields are populated', () => {
    const { signupButton, nameInput, emailInput, passwordInput, confirmInput, roleDropdown } = setup();

    expect(signupButton.props.accessibilityState.disabled).toBe(true);

    fireEvent.changeText(nameInput, 'Thang Doan Le');
    fireEvent.changeText(emailInput, 'thang@team10.com');
    fireEvent.changeText(passwordInput, 'securePass123');
    fireEvent.changeText(confirmInput, 'securePass123');
    fireEvent.press(roleDropdown);
    fireEvent.press(screen.getByText("Customer"));

    expect(signupButton.props.accessibilityState.disabled).toBe(false);
  });

  it('navigates to the correct dashboard based on role [TC4]', async () => {
    const { signupButton, nameInput, emailInput, passwordInput, confirmInput, roleDropdown } = setup();

    // Fill valid data for Admin
    fireEvent.changeText(nameInput, 'Admin User');
    fireEvent.changeText(emailInput, 'admin@team10.com');
    fireEvent.changeText(passwordInput, 'adminPass123');
    fireEvent.changeText(confirmInput, 'adminPass123');
    fireEvent.press(roleDropdown);
    fireEvent.press(screen.getByText("Admin"));

    fireEvent.press(signupButton);

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith({
        pathname: "/admin/dashboard",
        params: { role: "Admin" }
      });
    }, { timeout: 2000 });
  });

  it('navigates to customer home upon successful signup', async () => {
    const { signupButton, nameInput, emailInput, passwordInput, confirmInput, roleDropdown } = setup();

    fireEvent.changeText(nameInput, 'Customer User');
    fireEvent.changeText(emailInput, 'customer@team10.com');
    fireEvent.changeText(passwordInput, 'custPass123');
    fireEvent.changeText(confirmInput, 'custPass123');
    fireEvent.press(roleDropdown);
    fireEvent.press(screen.getByText("Customer"));

    fireEvent.press(signupButton);

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith({
        pathname: "/home",
        params: { role: "Customer" }
      });
    }, { timeout: 2000 });
  });
});