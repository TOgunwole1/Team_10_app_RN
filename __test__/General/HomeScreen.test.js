import { render, screen, userEvent } from '@testing-library/react-native';
import React from 'react';
import { Provider as PaperProvider } from 'react-native-paper';
import { CartProvider } from '../../src/context/CartContext';
import { CreatorProfileProvider } from '../../src/context/CreatorProfileContext';
import HomeScreen from '../../src/screens/HomeScreen';

// --- MOCKS ---
const mockReplace = jest.fn();
const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
  useLocalSearchParams: jest.fn(() => ({ role: 'customer' })),
}));
jest.mock('@expo/vector-icons', () => ({
  Ionicons: () => null,
}));
jest.mock('expo-linear-gradient', () => ({ LinearGradient: 'View' }));
jest.mock('expo-image', () => ({ Image: 'View' }));

jest.mock('../../src/components/CartModal', () => 'CartModal');
jest.mock('../../src/components/SuccessModal', () => 'SuccessModal');
jest.mock('../../src/components/BottomNav', () => 'BottomNav');
jest.mock('../../src/components/CategoryScroll', () => 'CategoryScroll');

// Initial Mock Data
const mockData = require('../../src/data/mockData');
jest.mock('../../src/data/mockData', () => ({
  categories: ["All", "Action"],
  featuredGames: [{ id: "f1", title: "Hollow Knight", price: "$14.99" }],
  allGames: [{ id: "g1", title: "Brotato", price: "$0.00", category: "Action" }],
  uiImages: { homeBackground: 1, profileAvatar: 1 },
}));

const { useLocalSearchParams, usePathname } = require('expo-router');

const findComponent = (node, type) => {
  if (!node) return false;
  if (node.type === type) return true;
  if (node.children) return node.children.some(child => findComponent(child, type));
  return false;
};

describe('HomeScreen Full Verification Suite', () => {
  beforeEach(() => jest.clearAllMocks());

  const renderHome = () => render(
    <PaperProvider>
      <CreatorProfileProvider>
        <CartProvider>
          <HomeScreen />
        </CartProvider>
      </CreatorProfileProvider>
    </PaperProvider>
  );

  // TC: Structural Check
  it('verifies all major UI modules are correctly mounted', () => {
    const { toJSON } = renderHome();
    const tree = toJSON();
    
    expect(findComponent(tree, 'CartModal')).toBe(true);
    expect(findComponent(tree, 'BottomNav')).toBe(true);
    expect(findComponent(tree, 'SuccessModal')).toBe(true);
  });

  // TC1A: Interact with Game Card
  it('allows user to interact with a game card', async () => {
    renderHome();
    const gameCard = screen.getByText(/Brotato/i);
    expect(gameCard).toBeTruthy();

    await userEvent.press(gameCard);
    // Assuming pressing the card opens a details modal or navigates
    // Here we would check for the expected outcome, e.g.:
    expect(mockPush).toHaveBeenCalledWith(
      expect.objectContaining({
        pathname: "/game-description",
        params: { 
          gameId: "g1",     
          role: "customer" 
        }
      })
    );
  });

  // TC1B: Role-Based Redirection
  it('redirects to dashboard when admin role is detected', () => {
    useLocalSearchParams.mockReturnValue({ role: 'admin' });
    renderHome();
    expect(mockReplace).toHaveBeenCalled();
  });

  // TC2: Empty State Check
  it('displays the empty state message when no games match the category', () => {
    // Override games to be empty
    mockData.allGames = []; 
    renderHome();

    expect(screen.getByText(/No games in this category yet/i)).toBeTruthy();
  });

  // TC3: Price Logic
  it('renders "DEMO" for free items', () => {
    mockData.allGames = [{ id: "g1", title: "FreeGame", price: "$0.00" }];
    renderHome();
    expect(screen.getByText('DEMO')).toBeTruthy();
  });

});