import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Blog } from '../blogs/models/blog.model';
import { CrudService } from '../common/crud.service';
import { ListQueryDto } from '../common/dto/list-query.dto';
import { Author } from './models/author.model';
@Injectable()
export class AuthorsService extends CrudService<Author> {
  constructor(
    @InjectModel(Author) authors: typeof Author,
    @InjectModel(Blog) private readonly blogs: typeof Blog,
  ) {
    super(authors, 'Author');
  }

  async findContentAll(query: ListQueryDto) {
    const result = await super.findAll(query);
    return {
      ...result,
      data: result.data.map((author) => this.contentView(author)),
    };
  }

  async searchContent(query: ListQueryDto) {
    if (!query.q?.trim())
      throw new BadRequestException("'q' parameter is required for search");
    const result = await super.findAll(query);
    return {
      data: result.data.map((author) => ({
        id: author.id,
        title: author.name,
        slug: author.slug,
      })),
    };
  }

  async findContentOne(id: number) {
    return this.contentView(await super.findOne(id));
  }

  private contentView(author: Author) {
    return {
      id: author.id,
      name: author.name,
      slug: author.slug,
      bio: author.bio,
      avatarUrl: author.avatarUrl,
      createdAt: author.createdAt,
      updatedAt: author.updatedAt,
    };
  }

  protected async beforeRemove(row: Author) {
    if (row.username)
      throw new BadRequestException(
        'Deactivate CMS accounts through /user/deactive/:id',
      );
    if (await this.blogs.count({ where: { authorId: row.id } })) {
      throw new BadRequestException(
        'Reassign linked blogs before deleting this author',
      );
    }
  }
}
