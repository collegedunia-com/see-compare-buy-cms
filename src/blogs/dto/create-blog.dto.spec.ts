import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateBlogDto } from './create-blog.dto';

const blog = (coverImageUrl: string) =>
  plainToInstance(CreateBlogDto, {
    authorId: 1,
    majorCategoryId: 1,
    title: 'Test article',
    slug: 'test-article',
    content: '<p>Test article body.</p>',
    coverImageUrl,
  });

describe('CreateBlogDto coverImageUrl', () => {
  it.each([
    'https://cdn.example.com/journal/test.jpg',
    'journal/test-image%20(1).jpg',
    '/assets/journal/legacy-cover.jpg',
  ])('accepts %s', async (coverImageUrl) => {
    expect(await validate(blog(coverImageUrl))).toHaveLength(0);
  });

  it.each([
    '../secret.jpg',
    '/assets/../secret.jpg',
    '//evil.example.com/image.jpg',
    'javascript:alert(1)',
  ])('rejects %s', async (coverImageUrl) => {
    expect(await validate(blog(coverImageUrl))).not.toHaveLength(0);
  });
});
