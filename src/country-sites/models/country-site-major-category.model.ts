import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Index,
  Model,
  Table,
} from 'sequelize-typescript';
import { MajorCategory } from '../../major-category/models/major-category.model';
import { CountrySite } from './country-site.model';

@Table({
  tableName: 'country_site_major_categories',
  underscored: true,
  timestamps: true,
})
export class CountrySiteMajorCategory extends Model {
  @Column({
    type: DataType.INTEGER.UNSIGNED,
    primaryKey: true,
    autoIncrement: true,
  })
  declare id: number;

  @Index({ name: 'uq_country_site_major_category', unique: true })
  @Index('idx_csmc_country_order')
  @ForeignKey(() => CountrySite)
  @Column({ type: DataType.INTEGER.UNSIGNED, allowNull: false })
  declare countrySiteId: number;

  @BelongsTo(() => CountrySite, { onDelete: 'CASCADE' })
  declare countrySite: CountrySite;

  @Index({ name: 'uq_country_site_major_category', unique: true })
  @Index('idx_csmc_major_category')
  @ForeignKey(() => MajorCategory)
  @Column({ type: DataType.INTEGER.UNSIGNED, allowNull: false })
  declare majorCategoryId: number;

  @BelongsTo(() => MajorCategory, { onDelete: 'CASCADE' })
  declare majorCategory: MajorCategory;

  @Index('idx_csmc_country_order')
  @Column({
    type: DataType.INTEGER.UNSIGNED,
    allowNull: false,
    defaultValue: 0,
  })
  declare sortOrder: number;

  declare createdAt: Date;
  declare updatedAt: Date;
}
