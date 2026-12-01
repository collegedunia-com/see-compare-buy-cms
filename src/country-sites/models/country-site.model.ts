import { Column, DataType, Index, Model, Table } from 'sequelize-typescript';

@Table({
  tableName: 'country_sites',
  underscored: true,
  timestamps: true,
  paranoid: true,
})
export class CountrySite extends Model {
  @Column({
    type: DataType.INTEGER.UNSIGNED,
    primaryKey: true,
    autoIncrement: true,
  })
  declare id: number;

  @Index({ name: 'uq_country_sites_site_key', unique: true })
  @Column({ type: DataType.STRING(32), allowNull: false })
  declare siteKey: string;

  @Index({ name: 'uq_country_sites_route_slug', unique: true })
  @Column({ type: DataType.STRING(32), allowNull: true })
  declare routeSlug: string | null;

  @Index('idx_country_sites_country_code')
  @Column({ type: DataType.CHAR(2), allowNull: true })
  declare countryCode: string | null;

  @Column({ type: DataType.STRING(120), allowNull: false })
  declare name: string;

  @Column({ type: DataType.STRING(120), allowNull: true })
  declare nativeName: string | null;

  @Column({ type: DataType.STRING(35), allowNull: false })
  declare locale: string;

  @Column({ type: DataType.STRING(10), allowNull: false })
  declare languageCode: string;

  @Column({ type: DataType.CHAR(3), allowNull: false })
  declare currencyCode: string;

  @Column({ type: DataType.STRING(64), allowNull: false, defaultValue: 'UTC' })
  declare timezone: string;

  @Column({ type: DataType.STRING(255), allowNull: true })
  declare seoTitle: string | null;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare seoDescription: string | null;

  @Column({ type: DataType.STRING(512), allowNull: true })
  declare logoPath: string | null;

  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: false })
  declare inheritGlobalContent: boolean;

  @Index('idx_country_sites_default_active')
  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: false })
  declare isDefault: boolean;

  @Index('idx_country_sites_default_active')
  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: false })
  declare isActive: boolean;

  declare createdAt: Date;
  declare updatedAt: Date;
  declare deletedAt: Date | null;
}
