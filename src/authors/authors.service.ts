import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Blog } from '../blogs/models/blog.model';
import { CrudService } from '../common/crud.service';
import { Author } from './models/author.model';
@Injectable()
export class AuthorsService extends CrudService<Author> {
  constructor(
    @InjectModel(Author) authors: typeof Author,
    @InjectModel(Blog) private readonly blogs: typeof Blog,
  ) {
    super(authors, 'Author');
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
