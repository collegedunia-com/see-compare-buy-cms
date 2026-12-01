import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Index,
  Model,
  Table,
} from 'sequelize-typescript';
import { MinorCategory } from '../../minor-category/models/minor-category.model';
import { CountrySite } from './country-site.model';

@Table({
  tableName: 'country_site_minor_categories',
  underscored: true,
  timestamps: true,
})
export class CountrySiteMinorCategory extends Model {
  @Column({
    type: DataType.INTEGER.UNSIGNED,
    primaryKey: true,
    autoIncrement: true,
  })
  declare id: number;

  @Index({ name: 'uq_country_site_minor_category', unique: true })
  @Index('idx_csmn_country_order')
  @ForeignKey(() => CountrySite)
  @Column({ type: DataType.INTEGER.UNSIGNED, allowNull: false })
  declare countrySiteId: number;

  @BelongsTo(() => CountrySite, { onDelete: 'CASCADE' })
  declare countrySite: CountrySite;

  @Index({ name: 'uq_country_site_minor_category', unique: true })
  @Index('idx_csmn_minor_category')
  @ForeignKey(() => MinorCategory)
  @Column({ type: DataType.INTEGER.UNSIGNED, allowNull: false })
  declare minorCategoryId: number;

  @BelongsTo(() => MinorCategory, { onDelete: 'CASCADE' })
  declare minorCategory: MinorCategory;

  @Index('idx_csmn_country_order')
  @Column({
    type: DataType.INTEGER.UNSIGNED,
    allowNull: false,
    defaultValue: 0,
  })
  declare sortOrder: number;

  declare createdAt: Date;
  declare updatedAt: Date;
}
