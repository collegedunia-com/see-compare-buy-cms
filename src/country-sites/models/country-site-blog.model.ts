import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Index,
  Model,
  Table,
} from 'sequelize-typescript';
import { Blog } from '../../blogs/models/blog.model';
import { CountrySite } from './country-site.model';

@Table({
  tableName: 'country_site_blogs',
  underscored: true,
  timestamps: true,
})
export class CountrySiteBlog extends Model {
  @Column({
    type: DataType.INTEGER.UNSIGNED,
    primaryKey: true,
    autoIncrement: true,
  })
  declare id: number;

  @Index({ name: 'uq_country_site_blog', unique: true })
  @Index('idx_csbl_country_order')
  @ForeignKey(() => CountrySite)
  @Column({ type: DataType.INTEGER.UNSIGNED, allowNull: false })
  declare countrySiteId: number;

  @BelongsTo(() => CountrySite, { onDelete: 'CASCADE' })
  declare countrySite: CountrySite;

  @Index({ name: 'uq_country_site_blog', unique: true })
  @Index('idx_csbl_blog')
  @ForeignKey(() => Blog)
  @Column({ type: DataType.INTEGER.UNSIGNED, allowNull: false })
  declare blogId: number;

  @BelongsTo(() => Blog, { onDelete: 'CASCADE' })
  declare blog: Blog;

  @Index('idx_csbl_country_order')
  @Column({
    type: DataType.INTEGER.UNSIGNED,
    allowNull: false,
    defaultValue: 0,
  })
  declare sortOrder: number;

  declare createdAt: Date;
  declare updatedAt: Date;
}
