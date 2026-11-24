import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { FindOptions, Includeable, Op, WhereOptions } from 'sequelize';
import { Model, ModelCtor } from 'sequelize-typescript';
import { ListQueryDto } from './dto/list-query.dto';

export abstract class CrudService<T extends Model> {
  protected includes: Includeable[] = [];
  protected filters: string[] = [];

  constructor(
    protected readonly model: ModelCtor<T>,
    protected readonly label: string,
    protected readonly titleField = 'name',
    protected readonly slugScope: string[] = [],
  ) {}

  async findAll(query: ListQueryDto) {
    const where: Record<string | symbol, unknown> = {};
    const term = query.q ?? query.title ?? query.name;
    if (term) where[this.titleField] = { [Op.like]: `%${term}%` };
    if (query.slug) where.slug = query.slug;
    const active = query.isActive ?? query.is_active;
    if (active !== undefined && this.model.getAttributes().isActive)
      where.isActive = active;
    for (const key of this.filters)
      if (query[key] !== undefined) where[key] = query[key];
    const { count, rows } = await this.model.findAndCountAll({
      where: where as WhereOptions,
      include: this.includes,
      distinct: this.includes.length > 0,
      limit: query.limit,
      offset: query.offset,
      order: [['id', 'DESC']],
    });
    return {
      total_count: count,
      count: rows.length,
      limit: query.limit,
      offset: query.offset,
      data: rows,
    };
  }

  async search(query: ListQueryDto) {
    if (!query.q?.trim())
      throw new BadRequestException("'q' parameter is required for search");
    const result = await this.findAll(query);
    return {
      data: result.data.map((row) => ({
        id: row.id,
        title: row.get(this.titleField),
        slug: row.get('slug'),
      })),
    };
  }

  async findOne(id: number, options: FindOptions = {}): Promise<T> {
    const row = await this.model.findByPk(id, {
      include: this.includes,
      ...options,
    });
    if (!row) throw new NotFoundException(`${this.label} not found`);
    return row;
  }

  async findBySlug(slug: string): Promise<T> {
    const row = await this.model.findOne({
      where: { slug } as WhereOptions,
      include: this.includes,
    });
    if (!row) throw new NotFoundException(`${this.label} not found`);
    return row;
  }

  async create(dto: object) {
    await this.beforeWrite(dto);
    await this.uniqueSlug(dto);
    return this.model.create({ ...dto } as any);
  }

  async update(id: number, dto: object) {
    const row = await this.findOne(id);
    const effective = { ...row.get({ plain: true }), ...dto };
    await this.beforeWrite(effective, row);
    await this.uniqueSlug(effective, id);
    return row.update(dto);
  }

  async remove(id: number) {
    const row = await this.findOne(id);
    await this.beforeRemove(row);
    await row.destroy();
    return { message: `${this.label} deleted successfully` };
  }

  protected async beforeWrite(data: any, existing?: T): Promise<void> {
    void data;
    void existing;
  }
  protected async beforeRemove(row: T): Promise<void> {
    void row;
  }

  protected async uniqueSlug(data: any, id?: number) {
    if (!data.slug) return;
    const where: any = { slug: data.slug };
    if (id) where.id = { [Op.ne]: id };
    for (const field of this.slugScope) where[field] = data[field];
    if (await this.model.findOne({ where, paranoid: false })) {
      throw new ConflictException(`${this.label} slug already exists`);
    }
  }
}
