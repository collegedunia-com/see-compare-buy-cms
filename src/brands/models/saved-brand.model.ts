import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from 'sequelize-typescript';
import { WebsiteUser } from '../../website-users/models/website-user.model';
import { Brand } from './brand.model';

@Table({ tableName: 'saved_brands', underscored: true, timestamps: false })
export class SavedBrand extends Model {
  @ForeignKey(() => WebsiteUser)
  @Column({ type: DataType.INTEGER.UNSIGNED, primaryKey: true })
  declare userId: number;

  @BelongsTo(() => WebsiteUser)
  declare user: WebsiteUser;

  @ForeignKey(() => Brand)
  @Column({ type: DataType.INTEGER.UNSIGNED, primaryKey: true })
  declare brandId: number;

  @BelongsTo(() => Brand)
  declare brand: Brand;

  @Column({
    type: DataType.DATE(3),
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  declare createdAt: Date;
}
