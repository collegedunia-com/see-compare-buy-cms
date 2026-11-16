import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Index,
  Model,
  Table,
} from 'sequelize-typescript';
import { Brand } from './brand.model';

export const BRAND_IMAGE_TYPES = [
  'logo',
  'banner',
  'thumbnail',
  'gallery',
  'other',
] as const;

export type BrandImageType = (typeof BRAND_IMAGE_TYPES)[number];

@Table({
  tableName: 'brand_images',
  underscored: true,
  timestamps: true,
  paranoid: true,
})
export class BrandImage extends Model {
  @Column({
    type: DataType.INTEGER.UNSIGNED,
    primaryKey: true,
    autoIncrement: true,
  })
  declare id: number;

  @Index({ name: 'idx_brand_images_brand_id' })
  @ForeignKey(() => Brand)
  @Column({ type: DataType.INTEGER.UNSIGNED, allowNull: false })
  declare brandId: number;

  @BelongsTo(() => Brand, { onUpdate: 'CASCADE', onDelete: 'CASCADE' })
  declare brand: Brand;

  @Column({ type: DataType.STRING(255), allowNull: true })
  declare imagePath: string | null;

  @Column({ type: DataType.STRING(255), allowNull: true })
  declare altText: string | null;

  @Column({ type: DataType.BOOLEAN, allowNull: true, defaultValue: null })
  declare isActive: boolean | null;

  @Column({ type: DataType.ENUM(...BRAND_IMAGE_TYPES), allowNull: false })
  declare imageType: BrandImageType;

  declare createdAt: Date;
  declare updatedAt: Date;
  declare deletedAt: Date | null;
}
