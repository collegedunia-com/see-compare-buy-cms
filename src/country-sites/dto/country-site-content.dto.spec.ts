import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { ReplaceCountrySiteContentDto } from './country-site-content.dto';

const validPayload = {
  majorCategoryIds: [7],
  minorCategoryIds: [19],
  brandIds: [42],
  blogIds: [135],
};

describe('ReplaceCountrySiteContentDto', () => {
  it('accepts ordered unique positive identifiers', async () => {
    const dto = plainToInstance(ReplaceCountrySiteContentDto, validPayload);
    await expect(validate(dto)).resolves.toHaveLength(0);
  });

  it.each([
    { ...validPayload, majorCategoryIds: [7, 7] },
    { ...validPayload, minorCategoryIds: [0] },
    { ...validPayload, brandIds: [1.5] },
    { ...validPayload, blogIds: '135' },
  ])('rejects malformed assignment arrays', async (payload) => {
    const dto = plainToInstance(ReplaceCountrySiteContentDto, payload);
    expect(await validate(dto)).not.toHaveLength(0);
  });
});
