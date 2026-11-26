import GameDescriptionScreen from '../../src/screens/GameDescriptionScreen';

describe('GameDescriptionScreen', () => {
  it('exports a screen component', () => {
    expect(GameDescriptionScreen).toHaveProperty('type', expect.any(Function));
  });
});