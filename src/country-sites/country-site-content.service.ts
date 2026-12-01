import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Transaction } from 'sequelize';
import { Sequelize } from 'sequelize-typescript';
import { Blog } from '../blogs/models/blog.model';
import { Brand } from '../brands/models/brand.model';
import { MajorCategory } from '../major-category/models/major-category.model';
import { MinorCategory } from '../minor-category/models/minor-category.model';
import { ReplaceCountrySiteContentDto } from './dto/country-site-content.dto';
import { CountrySiteBlog } from './models/country-site-blog.model';
import { CountrySiteBrand } from './models/country-site-brand.model';
import { CountrySiteMajorCategory } from './models/country-site-major-category.model';
import { CountrySiteMinorCategory } from './models/country-site-minor-category.model';
import { CountrySite } from './models/country-site.model';

@Injectable()
export class CountrySiteContentService {
  constructor(
    @InjectModel(CountrySite) private readonly sites: typeof CountrySite,
    @InjectModel(CountrySiteMajorCategory)
    private readonly siteMajors: typeof CountrySiteMajorCategory,
    @InjectModel(CountrySiteMinorCategory)
    private readonly siteMinors: typeof CountrySiteMinorCategory,
    @InjectModel(CountrySiteBrand)
    private readonly siteBrands: typeof CountrySiteBrand,
    @InjectModel(CountrySiteBlog)
    private readonly siteBlogs: typeof CountrySiteBlog,
    @InjectModel(MajorCategory)
    private readonly majorCategories: typeof MajorCategory,
    @InjectModel(MinorCategory)
    private readonly minorCategories: typeof MinorCategory,
    @InjectModel(Brand) private readonly brands: typeof Brand,
    @InjectModel(Blog) private readonly blogs: typeof Blog,
    private readonly sequelize: Sequelize,
  ) {}

  async getContent(countrySiteId: number, transaction?: Transaction) {
    const countrySite = await this.findSite(countrySiteId, transaction);
    const order = [
      ['sortOrder', 'ASC'],
      ['id', 'ASC'],
    ] as const;
    const [majorLinks, minorLinks, brandLinks, blogLinks] = await Promise.all([
      this.siteMajors.findAll({
        where: { countrySiteId },
        attributes: ['id', 'majorCategoryId', 'sortOrder'],
        order: order as any,
        transaction,
      }),
      this.siteMinors.findAll({
        where: { countrySiteId },
        attributes: ['id', 'minorCategoryId', 'sortOrder'],
        order: order as any,
        transaction,
      }),
      this.siteBrands.findAll({
        where: { countrySiteId },
        attributes: ['id', 'brandId', 'sortOrder'],
        order: order as any,
        transaction,
      }),
      this.siteBlogs.findAll({
        where: { countrySiteId },
        attributes: ['id', 'blogId', 'sortOrder'],
        order: order as any,
        transaction,
      }),
    ]);

    const majorIds = majorLinks.map((link) => link.majorCategoryId);
    const minorIds = minorLinks.map((link) => link.minorCategoryId);
    const brandIds = brandLinks.map((link) => link.brandId);
    const blogIds = blogLinks.map((link) => link.blogId);
    const [majors, minors, brands, blogs] = await Promise.all([
      this.majorCategories.findAll({
        where: { id: { [Op.in]: majorIds } },
        attributes: ['id', 'name', 'slug', 'isActive'],
        transaction,
      }),
      this.minorCategories.findAll({
        where: { id: { [Op.in]: minorIds } },
        attributes: ['id', 'majorCategoryId', 'name', 'slug', 'isActive'],
        transaction,
      }),
      this.brands.findAll({
        where: { id: { [Op.in]: brandIds } },
        attributes: ['id', 'minorCategoryId', 'name', 'slug', 'isActive'],
        transaction,
      }),
      this.blogs.findAll({
        where: { id: { [Op.in]: blogIds } },
        attributes: [
          'id',
          'majorCategoryId',
          'minorCategoryId',
          'brandId',
          'title',
          'slug',
          'isActive',
        ],
        transaction,
      }),
    ]);

    const majorById = new Map(majors.map((row) => [row.id, row]));
    const minorById = new Map(minors.map((row) => [row.id, row]));
    const brandById = new Map(brands.map((row) => [row.id, row]));
    const blogById = new Map(blogs.map((row) => [row.id, row]));

    return {
      countrySite: {
        id: countrySite.id,
        siteKey: countrySite.siteKey,
        routeSlug: countrySite.routeSlug,
        name: countrySite.name,
        isDefault: countrySite.isDefault,
        isActive: countrySite.isActive,
      },
      majorCategories: majorLinks.flatMap((link) => {
        const row = majorById.get(link.majorCategoryId);
        return row
          ? [
              {
                id: row.id,
                name: row.name,
                slug: row.slug,
                isActive: row.isActive,
                sortOrder: link.sortOrder,
              },
            ]
          : [];
      }),
      minorCategories: minorLinks.flatMap((link) => {
        const row = minorById.get(link.minorCategoryId);
        return row
          ? [
              {
                id: row.id,
                majorCategoryId: row.majorCategoryId,
                name: row.name,
                slug: row.slug,
                isActive: row.isActive,
                sortOrder: link.sortOrder,
              },
            ]
          : [];
      }),
      brands: brandLinks.flatMap((link) => {
        const row = brandById.get(link.brandId);
        if (!row) return [];
        const minor = minorById.get(row.minorCategoryId);
        return [
          {
            id: row.id,
            minorCategoryId: row.minorCategoryId,
            majorCategoryId: minor?.majorCategoryId ?? null,
            name: row.name,
            slug: row.slug,
            isActive: row.isActive,
            sortOrder: link.sortOrder,
          },
        ];
      }),
      blogs: blogLinks.flatMap((link) => {
        const row = blogById.get(link.blogId);
        return row
          ? [
              {
                id: row.id,
                majorCategoryId: row.majorCategoryId,
                minorCategoryId: row.minorCategoryId,
                brandId: row.brandId,
                title: row.title,
                slug: row.slug,
                isActive: row.isActive,
                sortOrder: link.sortOrder,
              },
            ]
          : [];
      }),
    };
  }

  async replaceContent(
    countrySiteId: number,
    dto: ReplaceCountrySiteContentDto,
  ) {
    return this.sequelize.transaction(async (transaction) => {
      const countrySite = await this.findSite(countrySiteId, transaction, true);
      if (countrySite.isDefault)
        throw new BadRequestException(
          'The global default site uses the complete catalog and cannot have explicit content assignments',
        );
      if (countrySite.isActive && dto.majorCategoryIds.length === 0)
        throw new BadRequestException(
          'An active country site must keep at least one major category assigned',
        );

      const [majors, minors, brands, blogs] = await Promise.all([
        this.majorCategories.findAll({
          where: { id: { [Op.in]: dto.majorCategoryIds } },
          attributes: ['id'],
          transaction,
        }),
        this.minorCategories.findAll({
          where: { id: { [Op.in]: dto.minorCategoryIds } },
          attributes: ['id', 'majorCategoryId'],
          transaction,
        }),
        this.brands.findAll({
          where: { id: { [Op.in]: dto.brandIds } },
          attributes: ['id', 'minorCategoryId'],
          transaction,
        }),
        this.blogs.findAll({
          where: { id: { [Op.in]: dto.blogIds } },
          attributes: ['id', 'majorCategoryId', 'minorCategoryId', 'brandId'],
          transaction,
        }),
      ]);

      this.ensureAllExist('Major category', dto.majorCategoryIds, majors);
      this.ensureAllExist('Minor category', dto.minorCategoryIds, minors);
      this.ensureAllExist('Brand', dto.brandIds, brands);
      this.ensureAllExist('Blog', dto.blogIds, blogs);
      this.validateHierarchy(dto, minors, brands, blogs);

      await Promise.all([
        this.siteMajors.destroy({ where: { countrySiteId }, transaction }),
        this.siteMinors.destroy({ where: { countrySiteId }, transaction }),
        this.siteBrands.destroy({ where: { countrySiteId }, transaction }),
        this.siteBlogs.destroy({ where: { countrySiteId }, transaction }),
      ]);

      await Promise.all([
        this.bulkReplace(
          this.siteMajors,
          dto.majorCategoryIds.map((majorCategoryId, sortOrder) => ({
            countrySiteId,
            majorCategoryId,
            sortOrder,
          })),
          transaction,
        ),
        this.bulkReplace(
          this.siteMinors,
          dto.minorCategoryIds.map((minorCategoryId, sortOrder) => ({
            countrySiteId,
            minorCategoryId,
            sortOrder,
          })),
          transaction,
        ),
        this.bulkReplace(
          this.siteBrands,
          dto.brandIds.map((brandId, sortOrder) => ({
            countrySiteId,
            brandId,
            sortOrder,
          })),
          transaction,
        ),
        this.bulkReplace(
          this.siteBlogs,
          dto.blogIds.map((blogId, sortOrder) => ({
            countrySiteId,
            blogId,
            sortOrder,
          })),
          transaction,
        ),
      ]);

      return this.getContent(countrySiteId, transaction);
    });
  }

  private async findSite(
    countrySiteId: number,
    transaction?: Transaction,
    lock = false,
  ) {
    const site = await this.sites.findByPk(countrySiteId, {
      transaction,
      ...(lock && transaction ? { lock: transaction.LOCK.UPDATE } : {}),
    });
    if (!site) throw new NotFoundException('Country site not found');
    return site;
  }

  private ensureAllExist(
    label: string,
    requestedIds: number[],
    rows: Array<{ id: number }>,
  ) {
    const found = new Set(rows.map((row) => row.id));
    const missing = requestedIds.filter((id) => !found.has(id));
    if (missing.length)
      throw new NotFoundException(
        `${label} IDs not found: ${missing.join(', ')}`,
      );
  }

  private validateHierarchy(
    dto: ReplaceCountrySiteContentDto,
    minors: MinorCategory[],
    brands: Brand[],
    blogs: Blog[],
  ) {
    const majorIds = new Set(dto.majorCategoryIds);
    const minorIds = new Set(dto.minorCategoryIds);
    const brandIds = new Set(dto.brandIds);
    const minorById = new Map(minors.map((row) => [row.id, row]));
    const brandById = new Map(brands.map((row) => [row.id, row]));

    for (const minor of minors) {
      if (!majorIds.has(minor.majorCategoryId))
        throw new BadRequestException(
          `Minor category ${minor.id} requires major category ${minor.majorCategoryId} to be assigned`,
        );
    }
    for (const brand of brands) {
      const minor = minorById.get(brand.minorCategoryId);
      if (!minorIds.has(brand.minorCategoryId) || !minor)
        throw new BadRequestException(
          `Brand ${brand.id} requires minor category ${brand.minorCategoryId} to be assigned`,
        );
      if (!majorIds.has(minor.majorCategoryId))
        throw new BadRequestException(
          `Brand ${brand.id} requires major category ${minor.majorCategoryId} to be assigned`,
        );
    }
    for (const blog of blogs) {
      if (!majorIds.has(blog.majorCategoryId))
        throw new BadRequestException(
          `Blog ${blog.id} requires major category ${blog.majorCategoryId} to be assigned`,
        );
      if (blog.minorCategoryId) {
        const minor = minorById.get(blog.minorCategoryId);
        if (!minorIds.has(blog.minorCategoryId) || !minor)
          throw new BadRequestException(
            `Blog ${blog.id} requires minor category ${blog.minorCategoryId} to be assigned`,
          );
        if (minor.majorCategoryId !== blog.majorCategoryId)
          throw new BadRequestException(
            `Blog ${blog.id} minor category ${minor.id} does not belong to major category ${blog.majorCategoryId}`,
          );
      }
      if (blog.brandId) {
        const brand = brandById.get(blog.brandId);
        if (!brandIds.has(blog.brandId) || !brand)
          throw new BadRequestException(
            `Blog ${blog.id} requires brand ${blog.brandId} to be assigned`,
          );
        if (
          !blog.minorCategoryId ||
          brand.minorCategoryId !== blog.minorCategoryId
        )
          throw new BadRequestException(
            `Blog ${blog.id} brand ${brand.id} does not belong to minor category ${blog.minorCategoryId ?? 'none'}`,
          );
      }
    }
  }

  private bulkReplace(
    model: { bulkCreate: (rows: any[], options: any) => Promise<unknown> },
    rows: Record<string, number>[],
    transaction: Transaction,
  ) {
    if (!rows.length) return Promise.resolve();
    return model.bulkCreate(rows, { transaction, validate: true });
  }
}
