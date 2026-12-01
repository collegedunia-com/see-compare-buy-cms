import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Index,
  Model,
  Table,
} from 'sequelize-typescript';
import { Brand } from '../../brands/models/brand.model';
import { CountrySite } from './country-site.model';

@Table({
  tableName: 'country_site_brands',
  underscored: true,
  timestamps: true,
})
export class CountrySiteBrand extends Model {
  @Column({
    type: DataType.INTEGER.UNSIGNED,
    primaryKey: true,
    autoIncrement: true,
  })
  declare id: number;

  @Index({ name: 'uq_country_site_brand', unique: true })
  @Index('idx_csb_country_order')
  @ForeignKey(() => CountrySite)
  @Column({ type: DataType.INTEGER.UNSIGNED, allowNull: false })
  declare countrySiteId: number;

  @BelongsTo(() => CountrySite, { onDelete: 'CASCADE' })
  declare countrySite: CountrySite;

  @Index({ name: 'uq_country_site_brand', unique: true })
  @Index('idx_csb_brand')
  @ForeignKey(() => Brand)
  @Column({ type: DataType.INTEGER.UNSIGNED, allowNull: false })
  declare brandId: number;

  @BelongsTo(() => Brand, { onDelete: 'CASCADE' })
  declare brand: Brand;

  @Index('idx_csb_country_order')
  @Column({
    type: DataType.INTEGER.UNSIGNED,
    allowNull: false,
    defaultValue: 0,
  })
  declare sortOrder: number;

  declare createdAt: Date;
  declare updatedAt: Date;
}
