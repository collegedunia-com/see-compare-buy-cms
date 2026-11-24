import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateAuthorDto } from './create-author.dto';

const author = (avatarUrl: string) =>
  plainToInstance(CreateAuthorDto, {
    name: 'Test Author',
    slug: 'test-author',
    avatarUrl,
  });

describe('CreateAuthorDto avatarUrl', () => {
  it.each([
    'https://cdn.example.com/authors/test.jpg',
    'authors/test-image%20(1).jpg',
  ])('accepts %s', async (avatarUrl) => {
    expect(await validate(author(avatarUrl))).toHaveLength(0);
  });

  it.each(['/authors/test.jpg', '../secret.jpg', 'javascript:alert(1)'])(
    'rejects %s',
    async (avatarUrl) => {
      expect(await validate(author(avatarUrl))).not.toHaveLength(0);
    },
  );
});
