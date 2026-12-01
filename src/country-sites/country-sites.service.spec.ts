import { BadRequestException, ConflictException } from '@nestjs/common';
import { CountrySitesService } from './country-sites.service';

const poland = {
  siteKey: 'pl',
  routeSlug: 'pl',
  countryCode: 'PL',
  name: 'Poland',
  nativeName: 'Polska',
  locale: 'pl-PL',
  languageCode: 'pl',
  currencyCode: 'PLN',
  timezone: 'Europe/Warsaw',
  isDefault: false,
  isActive: false,
};

describe('CountrySitesService', () => {
  const sites = {
    findOne: jest.fn(),
    findByPk: jest.fn(),
    create: jest.fn(),
  };
  const siteMajors = { count: jest.fn() };
  const rootRoutes = {
    assertAvailableForCountrySite: jest.fn(),
  };
  const transaction = { LOCK: { UPDATE: 'UPDATE' } };
  const sequelize = {
    transaction: jest.fn((callback) => callback(transaction)),
  };
  const service = new CountrySitesService(
    sites as any,
    siteMajors as any,
    rootRoutes as any,
    sequelize as any,
  );

  beforeEach(() => {
    jest.clearAllMocks();
    sites.findOne.mockResolvedValue(null);
    siteMajors.count.mockResolvedValue(1);
    rootRoutes.assertAvailableForCountrySite.mockResolvedValue(undefined);
    sites.create.mockImplementation(async (value) => value);
  });

  it('creates a valid country site', async () => {
    await expect(service.create(poland)).resolves.toEqual(poland);
    expect(sites.create).toHaveBeenCalledWith(expect.objectContaining(poland));
  });

  it('requires a route and country code for non-default sites', async () => {
    await expect(
      service.create({ ...poland, routeSlug: null }),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      service.create({ ...poland, countryCode: null }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects website-reserved route slugs', async () => {
    rootRoutes.assertAvailableForCountrySite.mockRejectedValue(
      new BadRequestException('reserved by the website'),
    );
    await expect(
      service.create({ ...poland, routeSlug: 'journal' }),
    ).rejects.toThrow('reserved by the website');
    await expect(
      service.create({ ...poland, routeSlug: 'how-we-rank' }),
    ).rejects.toThrow('reserved by the website');
  });

  it('rejects route slugs used by categories or articles', async () => {
    rootRoutes.assertAvailableForCountrySite.mockRejectedValue(
      new BadRequestException('conflicts with existing website content'),
    );
    await expect(
      service.create({ ...poland, routeSlug: 'travel' }),
    ).rejects.toThrow('conflicts with existing website content');
  });

  it('rejects invalid IANA timezones', async () => {
    await expect(
      service.create({ ...poland, timezone: 'Not/A_Real_Timezone' }),
    ).rejects.toThrow('valid IANA timezone');
  });

  it('requires country sites to be created inactive', async () => {
    await expect(service.create({ ...poland, isActive: true })).rejects.toThrow(
      'Create the country site as inactive',
    );
  });

  it('requires a major-category assignment before activation', async () => {
    const update = jest.fn().mockResolvedValue({ ...poland, isActive: true });
    sites.findByPk.mockResolvedValue({
      id: 2,
      ...poland,
      get: jest.fn().mockReturnValue({ id: 2, ...poland }),
      update,
    });
    siteMajors.count.mockResolvedValueOnce(0);

    await expect(service.update(2, { isActive: true })).rejects.toThrow(
      'Assign at least one major category',
    );
    expect(update).not.toHaveBeenCalled();

    siteMajors.count.mockResolvedValueOnce(1);
    await expect(service.update(2, { isActive: true })).resolves.toEqual({
      ...poland,
      isActive: true,
    });
  });

  it('locks routing identifiers once a site is active or has assignments', async () => {
    const update = jest.fn();
    sites.findByPk.mockResolvedValue({
      id: 2,
      ...poland,
      get: jest.fn().mockReturnValue({ id: 2, ...poland }),
      update,
    });
    siteMajors.count.mockResolvedValueOnce(1);

    await expect(service.update(2, { routeSlug: 'polska' })).rejects.toThrow(
      'cannot change after a country site is active or has content assignments',
    );
    expect(update).not.toHaveBeenCalled();

    sites.findByPk.mockResolvedValue({
      id: 2,
      ...poland,
      isActive: true,
      get: jest.fn().mockReturnValue({ id: 2, ...poland, isActive: true }),
      update,
    });
    siteMajors.count.mockResolvedValueOnce(0);
    await expect(service.update(2, { siteKey: 'poland' })).rejects.toThrow(
      'cannot change after a country site is active or has content assignments',
    );
  });

  it('allows only one default site', async () => {
    sites.findOne.mockImplementation(async ({ where }) =>
      where.isDefault ? { id: 1, siteKey: 'global' } : null,
    );

    await expect(
      service.create({
        ...poland,
        siteKey: 'global',
        routeSlug: null,
        countryCode: null,
        name: 'Global',
        locale: 'en-GB',
        languageCode: 'en',
        currencyCode: 'GBP',
        timezone: 'UTC',
        isDefault: true,
        isActive: true,
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('does not let the default site inherit its own content', async () => {
    await expect(
      service.create({
        ...poland,
        siteKey: 'global',
        routeSlug: null,
        countryCode: null,
        name: 'Global',
        locale: 'en-GB',
        languageCode: 'en',
        currencyCode: 'GBP',
        timezone: 'UTC',
        inheritGlobalContent: true,
        isDefault: true,
        isActive: true,
      }),
    ).rejects.toThrow('cannot inherit its own content');
  });

  it('does not delete the default site', async () => {
    sites.findByPk.mockResolvedValue({
      id: 1,
      isDefault: true,
      destroy: jest.fn(),
    });

    await expect(service.remove(1)).rejects.toThrow(
      'default country site cannot be deleted',
    );
  });
});
