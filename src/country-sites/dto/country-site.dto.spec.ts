import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateCountrySiteDto } from './country-site.dto';

const validSite = {
  siteKey: 'pl',
  routeSlug: 'pl',
  countryCode: 'PL',
  name: 'Poland',
  locale: 'pl-PL',
  languageCode: 'pl',
  currencyCode: 'PLN',
  timezone: 'Europe/Warsaw',
};

describe('CreateCountrySiteDto', () => {
  it('accepts a normalized country site', async () => {
    expect(
      await validate(plainToInstance(CreateCountrySiteDto, validSite)),
    ).toHaveLength(0);
  });

  it.each([
    ['siteKey', 'Poland'],
    ['routeSlug', '/pl'],
    ['countryCode', 'pl'],
    ['currencyCode', 'pln'],
    ['locale', 'not_a_locale'],
  ])('rejects an invalid %s', async (field, value) => {
    const dto = plainToInstance(CreateCountrySiteDto, {
      ...validSite,
      [field]: value,
    });
    expect(await validate(dto)).not.toHaveLength(0);
  });

  it('keeps SEO descriptions within a practical search-snippet length', async () => {
    const dto = plainToInstance(CreateCountrySiteDto, {
      ...validSite,
      seoDescription: 'x'.repeat(321),
    });
    expect(await validate(dto)).not.toHaveLength(0);
  });
});
