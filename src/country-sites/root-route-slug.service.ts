import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Blog } from '../blogs/models/blog.model';
import { MajorCategory } from '../major-category/models/major-category.model';
import { CountrySite } from './models/country-site.model';

export const RESERVED_COUNTRY_ROUTE_SLUGS = new Set([
  'about-us',
  'account',
  'api',
  'compare',
  'default',
  'deals',
  'editorial-policy',
  'how-we-rank',
  'journal',
  'myaccount',
  'privacy-policy',
  'sign-in',
  'terms',
]);

/** Keeps country entry routes distinct from existing root-level website routes. */
@Injectable()
export class RootRouteSlugService {
  constructor(
    @InjectModel(CountrySite) private readonly sites: typeof CountrySite,
    @InjectModel(MajorCategory)
    private readonly majorCategories: typeof MajorCategory,
    @InjectModel(Blog) private readonly blogs: typeof Blog,
  ) {}

  async assertAvailableForCountrySite(routeSlug: string) {
    if (RESERVED_COUNTRY_ROUTE_SLUGS.has(routeSlug))
      throw new BadRequestException(
        `The route slug ${routeSlug} is reserved by the website`,
      );

    const [majorCategory, blog] = await Promise.all([
      this.majorCategories.findOne({
        where: { slug: routeSlug },
        paranoid: false,
      }),
      this.blogs.findOne({ where: { slug: routeSlug }, paranoid: false }),
    ]);
    if (majorCategory || blog)
      throw new BadRequestException(
        `The route slug ${routeSlug} conflicts with existing website content`,
      );
  }

  async assertAvailableForContent(slug: string) {
    const countrySite = await this.sites.findOne({
      where: { routeSlug: slug },
      paranoid: false,
    });
    if (countrySite)
      throw new BadRequestException(
        `The slug ${slug} conflicts with an existing country site route`,
      );
  }
}
