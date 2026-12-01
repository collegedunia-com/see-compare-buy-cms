import { MajorCategoryService } from './major-category.service';

describe('MajorCategoryService country-route validation', () => {
  const majors = {
    create: jest.fn(),
    findOne: jest.fn(),
    findByPk: jest.fn(),
  };
  const minors = { count: jest.fn() };
  const blogs = { count: jest.fn() };
  const rootRoutes = { assertAvailableForContent: jest.fn() };
  const service = new MajorCategoryService(
    majors as any,
    minors as any,
    blogs as any,
    rootRoutes as any,
  );

  beforeEach(() => {
    jest.clearAllMocks();
    majors.findOne.mockResolvedValue(null);
    majors.create.mockImplementation(async (value) => value);
    rootRoutes.assertAvailableForContent.mockResolvedValue(undefined);
  });

  it('checks country routes on create and slug updates', async () => {
    await service.create({ name: 'Travel', slug: 'travel' });
    expect(rootRoutes.assertAvailableForContent).toHaveBeenCalledWith('travel');

    const update = jest.fn().mockResolvedValue({ id: 7, slug: 'journeys' });
    majors.findByPk.mockResolvedValue({
      id: 7,
      get: jest.fn().mockReturnValue({ id: 7, name: 'Travel', slug: 'travel' }),
      update,
    });
    await service.update(7, { slug: 'journeys' });

    expect(rootRoutes.assertAvailableForContent).toHaveBeenCalledWith(
      'journeys',
    );
    expect(update).toHaveBeenCalledWith({ slug: 'journeys' });
  });
});
