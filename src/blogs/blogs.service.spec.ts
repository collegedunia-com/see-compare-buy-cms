import { BlogsService } from './blogs.service';

describe('BlogsService country-route validation', () => {
  const blogs = {
    create: jest.fn(),
    findOne: jest.fn(),
    findByPk: jest.fn(),
  };
  const authors = { findByPk: jest.fn() };
  const majors = { findByPk: jest.fn() };
  const minors = { findByPk: jest.fn() };
  const brands = { findByPk: jest.fn() };
  const rootRoutes = { assertAvailableForContent: jest.fn() };
  const service = new BlogsService(
    blogs as any,
    authors as any,
    majors as any,
    minors as any,
    brands as any,
    rootRoutes as any,
  );
  const article = {
    authorId: 1,
    majorCategoryId: 7,
    minorCategoryId: null,
    brandId: null,
    title: 'Poland guide',
    slug: 'poland-guide',
    content: '<p>Guide</p>',
    isActive: false,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    authors.findByPk.mockResolvedValue({ id: 1 });
    majors.findByPk.mockResolvedValue({ id: 7, isActive: true });
    minors.findByPk.mockResolvedValue(null);
    brands.findByPk.mockResolvedValue(null);
    blogs.findOne.mockResolvedValue(null);
    blogs.create.mockImplementation(async (value) => value);
    rootRoutes.assertAvailableForContent.mockResolvedValue(undefined);
  });

  it('checks country routes on create and slug updates', async () => {
    await service.create(article);
    expect(rootRoutes.assertAvailableForContent).toHaveBeenCalledWith(
      'poland-guide',
    );

    const update = jest
      .fn()
      .mockResolvedValue({ id: 135, ...article, slug: 'new-poland-guide' });
    blogs.findByPk.mockResolvedValue({
      id: 135,
      get: jest.fn().mockReturnValue({ id: 135, ...article }),
      update,
    });
    await service.update(135, { slug: 'new-poland-guide' });

    expect(rootRoutes.assertAvailableForContent).toHaveBeenCalledWith(
      'new-poland-guide',
    );
    expect(update).toHaveBeenCalledWith({ slug: 'new-poland-guide' });
  });
});
