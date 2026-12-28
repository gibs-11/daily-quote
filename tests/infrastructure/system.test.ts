import { requestPersistentStorage } from '../../src/infrastructure/system';

describe('requestPersistentStorage', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const givenStorage = (storage: unknown) => vi.stubGlobal('navigator', { storage });

  it('reports what the browser answers', async () => {
    givenStorage({ persist: async () => true });

    expect(await requestPersistentStorage()).toBe(true);
  });

  it('resolves false when the browser cannot persist', async () => {
    givenStorage(undefined);

    expect(await requestPersistentStorage()).toBe(false);
  });

  it('resolves false when the request fails', async () => {
    givenStorage({ persist: () => Promise.reject(new Error('denied')) });

    expect(await requestPersistentStorage()).toBe(false);
  });
});
