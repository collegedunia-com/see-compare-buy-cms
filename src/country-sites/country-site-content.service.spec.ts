import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CountrySiteContentService } from './country-site-content.service';

describe('CountrySiteContentService', () => {
  const transaction = { LOCK: { UPDATE: 'UPDATE' } };
  const model = () => ({
    findAll: jest.fn(),
    findByPk: jest.fn(),
    destroy: jest.fn().mockResolvedValue(0),
    bulkCreate: jest.fn().mockResolvedValue([]),
  });
  const sites = model();
  const siteMajors = model();
  const siteMinors = model();
  const siteBrands = model();
  const siteBlogs = model();
  const majorCategories = model();
  const minorCategories = model();
  const brands = model();
  const blogs = model();
  const sequelize = {
    transaction: jest.fn((callback) => callback(transaction)),
  };
  const service = new CountrySiteContentService(
    sites as any,
    siteMajors as any,
    siteMinors as any,
    siteBrands as any,
    siteBlogs as any,
    majorCategories as any,
    minorCategories as any,
    brands as any,
    blogs as any,
    sequelize as any,
  );
  const dto = {
    majorCategoryIds: [8, 7],
    minorCategoryIds: [19],
    brandIds: [42],
    blogIds: [135],
  };

  beforeEach(() => {
    jest.clearAllMocks();
    sites.findByPk.mockResolvedValue({
      id: 2,
      siteKey: 'pl',
      isDefault: false,
    });
    majorCategories.findAll.mockResolvedValue([{ id: 7 }, { id: 8 }]);
    minorCategories.findAll.mockResolvedValue([{ id: 19, majorCategoryId: 7 }]);
    brands.findAll.mockResolvedValue([{ id: 42, minorCategoryId: 19 }]);
    blogs.findAll.mockResolvedValue([
      {
        id: 135,
        majorCategoryId: 7,
        minorCategoryId: 19,
        brandId: 42,
      },
    ]);
  });

  it('replaces every mapping in one transaction and preserves array order', async () => {
    const response = { countrySite: { id: 2 } };
    jest.spyOn(service, 'getContent').mockResolvedValueOnce(response as any);

    await expect(service.replaceContent(2, dto)).resolves.toEqual(response);

    expect(siteMajors.destroy).toHaveBeenCalledWith({
      where: { countrySiteId: 2 },
      transaction,
    });
    expect(siteMajors.bulkCreate).toHaveBeenCalledWith(
      [
        { countrySiteId: 2, majorCategoryId: 8, sortOrder: 0 },
        { countrySiteId: 2, majorCategoryId: 7, sortOrder: 1 },
      ],
      { transaction, validate: true },
    );
    expect(siteMinors.bulkCreate).toHaveBeenCalledWith(
      [{ countrySiteId: 2, minorCategoryId: 19, sortOrder: 0 }],
      { transaction, validate: true },
    );
    expect(siteBrands.bulkCreate).toHaveBeenCalledWith(
      [{ countrySiteId: 2, brandId: 42, sortOrder: 0 }],
      { transaction, validate: true },
    );
    expect(siteBlogs.bulkCreate).toHaveBeenCalledWith(
      [{ countrySiteId: 2, blogId: 135, sortOrder: 0 }],
      { transaction, validate: true },
    );
  });

  it('returns ordered summaries with the hierarchy IDs needed by the CMS', async () => {
    sites.findByPk.mockResolvedValue({
      id: 2,
      siteKey: 'pl',
      routeSlug: 'pl',
      name: 'Poland',
      isDefault: false,
      isActive: true,
    });
    siteMajors.findAll.mockResolvedValue([
      { id: 1, majorCategoryId: 7, sortOrder: 0 },
    ]);
    siteMinors.findAll.mockResolvedValue([
      { id: 2, minorCategoryId: 19, sortOrder: 0 },
    ]);
    siteBrands.findAll.mockResolvedValue([
      { id: 3, brandId: 42, sortOrder: 0 },
    ]);
    siteBlogs.findAll.mockResolvedValue([{ id: 4, blogId: 135, sortOrder: 0 }]);
    majorCategories.findAll.mockResolvedValue([
      { id: 7, name: 'Travel', slug: 'travel', isActive: true },
    ]);
    minorCategories.findAll.mockResolvedValue([
      {
        id: 19,
        majorCategoryId: 7,
        name: 'Hotels',
        slug: 'hotels',
        isActive: true,
      },
    ]);
    brands.findAll.mockResolvedValue([
      {
        id: 42,
        minorCategoryId: 19,
        name: 'Hotel Polska',
        slug: 'hotel-polska',
        isActive: true,
      },
    ]);
    blogs.findAll.mockResolvedValue([
      {
        id: 135,
        majorCategoryId: 7,
        minorCategoryId: 19,
        brandId: 42,
        title: 'Poland hotel guide',
        slug: 'poland-hotel-guide',
        isActive: true,
      },
    ]);

    await expect(service.getContent(2)).resolves.toMatchObject({
      countrySite: { id: 2, siteKey: 'pl' },
      minorCategories: [{ id: 19, majorCategoryId: 7, sortOrder: 0 }],
      brands: [
        {
          id: 42,
          minorCategoryId: 19,
          majorCategoryId: 7,
          sortOrder: 0,
        },
      ],
      blogs: [
        {
          id: 135,
          majorCategoryId: 7,
          minorCategoryId: 19,
          brandId: 42,
          sortOrder: 0,
        },
      ],
    });
  });

  it('rejects explicit mappings for the global default site', async () => {
    sites.findByPk.mockResolvedValue({
      id: 1,
      siteKey: 'global',
      isDefault: true,
    });

    await expect(service.replaceContent(1, dto)).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(siteMajors.destroy).not.toHaveBeenCalled();
  });

  it('rejects references to records that do not exist', async () => {
    brands.findAll.mockResolvedValue([]);

    await expect(service.replaceContent(2, dto)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(siteMajors.destroy).not.toHaveBeenCalled();
  });

  it('requires selected parent categories for minors and brands', async () => {
    await expect(
      service.replaceContent(2, { ...dto, majorCategoryIds: [8] }),
    ).rejects.toThrow('requires major category 7');
    await expect(
      service.replaceContent(2, { ...dto, minorCategoryIds: [] }),
    ).rejects.toThrow('requires minor category 19');
  });

  it('requires every mapped blog dependency', async () => {
    brands.findAll.mockResolvedValueOnce([]);
    await expect(
      service.replaceContent(2, { ...dto, blogIds: [135], brandIds: [] }),
    ).rejects.toThrow('requires brand 42');
    minorCategories.findAll.mockResolvedValueOnce([]);
    brands.findAll.mockResolvedValueOnce([]);
    await expect(
      service.replaceContent(2, {
        ...dto,
        blogIds: [135],
        minorCategoryIds: [],
        brandIds: [],
      }),
    ).rejects.toThrow('requires minor category 19');
  });

  it('does not clear the last major category from an active site', async () => {
    sites.findByPk.mockResolvedValue({
      id: 2,
      siteKey: 'pl',
      isDefault: false,
      isActive: true,
    });

    await expect(
      service.replaceContent(2, {
        majorCategoryIds: [],
        minorCategoryIds: [],
        brandIds: [],
        blogIds: [],
      }),
    ).rejects.toThrow('must keep at least one major category');
    expect(siteMajors.destroy).not.toHaveBeenCalled();
  });

  it('rejects a blog whose minor category belongs to another major', async () => {
    minorCategories.findAll.mockResolvedValue([{ id: 19, majorCategoryId: 8 }]);
    brands.findAll.mockResolvedValue([]);
    blogs.findAll.mockResolvedValue([
      {
        id: 135,
        majorCategoryId: 7,
        minorCategoryId: 19,
        brandId: null,
      },
    ]);

    await expect(
      service.replaceContent(2, {
        majorCategoryIds: [7, 8],
        minorCategoryIds: [19],
        brandIds: [],
        blogIds: [135],
      }),
    ).rejects.toThrow('does not belong to major category 7');
  });

  it('rejects a blog whose brand belongs to another minor category', async () => {
    minorCategories.findAll.mockResolvedValue([
      { id: 19, majorCategoryId: 7 },
      { id: 20, majorCategoryId: 7 },
    ]);
    brands.findAll.mockResolvedValue([{ id: 42, minorCategoryId: 20 }]);
    blogs.findAll.mockResolvedValue([
      {
        id: 135,
        majorCategoryId: 7,
        minorCategoryId: 19,
        brandId: 42,
      },
    ]);

    await expect(
      service.replaceContent(2, {
        majorCategoryIds: [7],
        minorCategoryIds: [19, 20],
        brandIds: [42],
        blogIds: [135],
      }),
    ).rejects.toThrow('does not belong to minor category 19');
  });

  it('rejects a missing country site', async () => {
    sites.findByPk.mockResolvedValue(null);
    await expect(service.replaceContent(999, dto)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
