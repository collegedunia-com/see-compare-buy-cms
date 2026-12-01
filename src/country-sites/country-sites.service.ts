import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Transaction, WhereOptions } from 'sequelize';
import { Sequelize } from 'sequelize-typescript';
import { CrudService } from '../common/crud.service';
import { CountrySiteListQueryDto } from './dto/country-site.dto';
import { CountrySiteMajorCategory } from './models/country-site-major-category.model';
import { CountrySite } from './models/country-site.model';
import { RootRouteSlugService } from './root-route-slug.service';

@Injectable()
export class CountrySitesService extends CrudService<CountrySite> {
  protected filters = ['siteKey', 'routeSlug', 'countryCode', 'isDefault'];

  constructor(
    @InjectModel(CountrySite) private readonly sites: typeof CountrySite,
    @InjectModel(CountrySiteMajorCategory)
    private readonly siteMajors: typeof CountrySiteMajorCategory,
    private readonly rootRoutes: RootRouteSlugService,
    private readonly sequelize: Sequelize,
  ) {
    super(sites, 'Country site');
  }

  async findBySiteKey(siteKey: string): Promise<CountrySite> {
    const row = await this.sites.findOne({ where: { siteKey } });
    if (!row) throw new NotFoundException('Country site not found');
    return row;
  }

  async search(query: CountrySiteListQueryDto) {
    if (!query.q?.trim())
      throw new BadRequestException("'q' parameter is required for search");
    const result = await this.findAll(query);
    return {
      data: result.data.map((row) => ({
        id: row.id,
        title: row.name,
        slug: row.siteKey,
        routeSlug: row.routeSlug,
      })),
    };
  }

  async update(id: number, dto: object) {
    return this.sequelize.transaction(async (transaction) => {
      const row = await this.findOne(id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      const effective = { ...row.get({ plain: true }), ...dto };
      await this.beforeWrite(effective, row, transaction);
      return row.update(dto, { transaction });
    });
  }

  protected async beforeWrite(
    data: Record<string, unknown>,
    existing?: CountrySite,
    transaction?: Transaction,
  ) {
    const siteKey = String(data.siteKey ?? '');
    const routeSlug = data.routeSlug == null ? null : String(data.routeSlug);
    const countryCode =
      data.countryCode == null ? null : String(data.countryCode);
    const timezone = String(data.timezone ?? 'UTC');
    const locale = String(data.locale ?? '');
    const isDefault = data.isDefault === true;
    const isActive = data.isActive === true;

    if (isDefault) {
      if (siteKey !== 'global')
        throw new BadRequestException(
          'The default country site must use the site key global',
        );
      if (routeSlug !== null || countryCode !== null)
        throw new BadRequestException(
          'The default country site cannot have a route slug or country code',
        );
      if (!isActive)
        throw new BadRequestException(
          'The default country site must remain active',
        );
      if (data.inheritGlobalContent === true)
        throw new BadRequestException(
          'The default country site cannot inherit its own content',
        );
    } else {
      if (siteKey === 'global')
        throw new BadRequestException(
          'The site key global is reserved for the default country site',
        );
      if (!routeSlug || !countryCode)
        throw new BadRequestException(
          'Country sites require both a route slug and country code',
        );
    }

    if (existing?.isDefault && !isDefault)
      throw new BadRequestException(
        'The default country site cannot be unset; promote another site through a future controlled migration',
      );

    const routingIdentityChanged = Boolean(
      existing &&
        (siteKey !== existing.siteKey || routeSlug !== existing.routeSlug),
    );
    let assignedMajorCount: number | undefined;
    if (existing?.id && (routingIdentityChanged || (!isDefault && isActive))) {
      assignedMajorCount = await this.siteMajors.count({
        where: { countrySiteId: existing.id },
        transaction,
      });
    }

    if (
      routingIdentityChanged &&
      (existing?.isActive || isActive || Boolean(assignedMajorCount))
    )
      throw new BadRequestException(
        'The site key and route slug cannot change after a country site is active or has content assignments',
      );

    if (routeSlug)
      await this.rootRoutes.assertAvailableForCountrySite(routeSlug);

    if (!isDefault && isActive) {
      if (!existing?.id)
        throw new BadRequestException(
          'Create the country site as inactive, assign at least one major category, then activate it',
        );
      if (!assignedMajorCount)
        throw new BadRequestException(
          'Assign at least one major category before activating this country site',
        );
    }

    try {
      Intl.getCanonicalLocales(locale);
    } catch {
      throw new BadRequestException('Locale must be a valid BCP 47 locale');
    }

    try {
      new Intl.DateTimeFormat('en', { timeZone: timezone }).format();
    } catch {
      throw new BadRequestException('Timezone must be a valid IANA timezone');
    }

    await this.ensureUnique('siteKey', siteKey, existing?.id);
    if (routeSlug)
      await this.ensureUnique('routeSlug', routeSlug, existing?.id);

    if (isDefault) {
      const where: Record<string | symbol, unknown> = { isDefault: true };
      if (existing?.id) where.id = { [Op.ne]: existing.id };
      if (
        await this.sites.findOne({
          where: where as WhereOptions,
          paranoid: false,
        })
      )
        throw new ConflictException('A default country site already exists');
    }
  }

  protected async beforeRemove(row: CountrySite) {
    if (row.isDefault)
      throw new BadRequestException(
        'The default country site cannot be deleted',
      );
  }

  private async ensureUnique(
    field: 'siteKey' | 'routeSlug',
    value: string,
    id?: number,
  ) {
    const where: Record<string | symbol, unknown> = { [field]: value };
    if (id) where.id = { [Op.ne]: id };
    if (
      await this.sites.findOne({
        where: where as WhereOptions,
        paranoid: false,
      })
    )
      throw new ConflictException(
        `Country site ${field === 'siteKey' ? 'key' : 'route slug'} already exists`,
      );
  }
}
