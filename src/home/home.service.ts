import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ModelCtor } from 'sequelize-typescript';
import { Op } from 'sequelize';
import { ActivityLog } from '../activity-logs/models/activity-logs.model';
import { Author } from '../authors/models/author.model';
import { Blog } from '../blogs/models/blog.model';
import { Brand } from '../brands/models/brand.model';
import { MajorCategory } from '../major-category/models/major-category.model';
import { MinorCategory } from '../minor-category/models/minor-category.model';
import { WebsiteUser } from '../website-users/models/website-user.model';
@Injectable()
export class HomeService {
  constructor(
    @InjectModel(MajorCategory) private readonly majors: typeof MajorCategory,
    @InjectModel(MinorCategory) private readonly minors: typeof MinorCategory,
    @InjectModel(Brand) private readonly brands: typeof Brand,
    @InjectModel(Blog) private readonly blogs: typeof Blog,
    @InjectModel(Author) private readonly authors: typeof Author,
    @InjectModel(WebsiteUser) private readonly users: typeof WebsiteUser,
    @InjectModel(ActivityLog) private readonly activities: typeof ActivityLog,
  ) {}
  private async states(model: ModelCtor) {
    const [active, inactive] = await Promise.all([
      model.count({ where: { isActive: true } }),
      model.count({ where: { isActive: false } }),
    ]);
    return { active, inactive };
  }
  async getHomeData(isAdmin = false) {
    const [
      major_categories,
      minor_categories,
      brands,
      blogs,
      authors,
      website_users,
    ] = await Promise.all([
      this.states(this.majors),
      this.states(this.minors),
      this.states(this.brands),
      this.states(this.blogs),
      this.authors.count(),
      isAdmin ? this.users.count() : undefined,
    ]);
    const recent_blogs = await this.blogs.findAll({
      limit: 10,
      order: [['updatedAt', 'DESC']],
      attributes: ['id', 'title', 'slug', 'isActive', 'updatedAt'],
    });
    const adminData = isAdmin
      ? {
          website_users,
          last_10_logins: await this.authors.findAll({
            where: { lastLoginAt: { [Op.ne]: null } },
            limit: 10,
            order: [['lastLoginAt', 'DESC']],
            attributes: ['id', 'name', 'username', 'lastLoginAt'],
          }),
          last_10_activities: await this.activities.findAll({
            limit: 10,
            order: [['id', 'DESC']],
            attributes: ['id', 'message', 'method', 'createdAt', 'ip_address'],
          }),
        }
      : {};
    return {
      major_categories,
      minor_categories,
      brands,
      blogs,
      authors,
      recent_blogs,
      ...adminData,
    };
  }
}
