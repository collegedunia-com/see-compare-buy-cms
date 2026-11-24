import { AuthorsService } from './authors.service';

const author = {
  id: 4,
  name: 'Maya Okafor',
  slug: 'maya-okafor',
  bio: 'Travel editor',
  avatarUrl: 'authors/maya.jpg',
  username: 'maya',
  email: 'maya@example.com',
  role: 'admin',
  lastLoginAt: new Date(),
  createdAt: new Date('2026-01-01T00:00:00Z'),
  updatedAt: new Date('2026-01-02T00:00:00Z'),
};

describe('AuthorsService content responses', () => {
  const authors = {
    findAndCountAll: jest.fn(),
    findByPk: jest.fn(),
  };
  const service = new AuthorsService(authors as any, {} as any);

  beforeEach(() => {
    jest.clearAllMocks();
    authors.findAndCountAll.mockResolvedValue({ count: 1, rows: [author] });
    authors.findByPk.mockResolvedValue(author);
  });

  it('does not expose CMS authentication metadata in author listings', async () => {
    const result = await service.findContentAll({ limit: 20, offset: 0 });

    expect(result.data[0]).toEqual(
      expect.objectContaining({ id: 4, name: 'Maya Okafor' }),
    );
    expect(result.data[0]).not.toHaveProperty('email');
    expect(result.data[0]).not.toHaveProperty('username');
    expect(result.data[0]).not.toHaveProperty('role');
    expect(result.data[0]).not.toHaveProperty('lastLoginAt');
  });

  it('does not expose CMS authentication metadata in an author detail', async () => {
    const result = await service.findContentOne(4);

    expect(result).not.toHaveProperty('email');
    expect(result).not.toHaveProperty('username');
  });
});
