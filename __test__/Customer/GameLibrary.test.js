import GameLibraryScreen from '../../app/library';

describe('GameLibraryScreen', () => {
  it('exports a screen component', () => {
    expect(GameLibraryScreen).toHaveProperty('type', expect.any(Function));
  });
});