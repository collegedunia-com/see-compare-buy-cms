import { BadRequestException } from '@nestjs/common';
import { RootRouteSlugService } from './root-route-slug.service';

describe('RootRouteSlugService', () => {
  const sites = { findOne: jest.fn() };
  const majorCategories = { findOne: jest.fn() };
  const blogs = { findOne: jest.fn() };
  const service = new RootRouteSlugService(
    sites as any,
    majorCategories as any,
    blogs as any,
  );

  beforeEach(() => {
    jest.clearAllMocks();
    sites.findOne.mockResolvedValue(null);
    majorCategories.findOne.mockResolvedValue(null);
    blogs.findOne.mockResolvedValue(null);
  });

  it('rejects static and existing content routes for a country site', async () => {
    await expect(
      service.assertAvailableForCountrySite('journal'),
    ).rejects.toBeInstanceOf(BadRequestException);

    majorCategories.findOne.mockResolvedValueOnce({ id: 7 });
    await expect(
      service.assertAvailableForCountrySite('travel'),
    ).rejects.toThrow('conflicts with existing website content');
  });

  it('rejects country routes for new or renamed root content', async () => {
    sites.findOne.mockResolvedValue({ id: 2, routeSlug: 'pl' });

    await expect(service.assertAvailableForContent('pl')).rejects.toThrow(
      'conflicts with an existing country site route',
    );
    expect(sites.findOne).toHaveBeenCalledWith({
      where: { routeSlug: 'pl' },
      paranoid: false,
    });
  });

  it('allows unused root slugs in both directions', async () => {
    await expect(
      service.assertAvailableForCountrySite('pl'),
    ).resolves.toBeUndefined();
    await expect(
      service.assertAvailableForContent('poland-guide'),
    ).resolves.toBeUndefined();
  });
});
