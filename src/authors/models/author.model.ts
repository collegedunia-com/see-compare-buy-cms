import {
  Column,
  DataType,
  DefaultScope,
  Model,
  Table,
} from 'sequelize-typescript';

@DefaultScope(() => ({ attributes: { exclude: ['passwordHash'] } }))
@Table({
  tableName: 'authors',
  underscored: true,
  timestamps: true,
  paranoid: true,
})
export class Author extends Model {
  @Column({
    type: DataType.INTEGER.UNSIGNED,
    primaryKey: true,
    autoIncrement: true,
  })
  declare id: number;

  @Column({ type: DataType.STRING(120), allowNull: false })
  declare name: string;

  @Column({ type: DataType.STRING(140), allowNull: false, unique: true })
  declare slug: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare bio: string | null;

  @Column({ type: DataType.STRING(2048), allowNull: true })
  declare avatarUrl: string | null;

  @Column({ type: DataType.STRING(100), allowNull: true, unique: true })
  declare username: string | null;

  @Column({ type: DataType.STRING(255), allowNull: true, unique: true })
  declare email: string | null;

  @Column({ type: DataType.STRING(255), allowNull: true })
  declare passwordHash: string | null;

  @Column({
    type: DataType.ENUM('admin', 'user'),
    allowNull: false,
    defaultValue: 'user',
  })
  declare role: 'admin' | 'user';

  @Column({ type: DataType.DATE, allowNull: true })
  declare lastLoginAt: Date | null;

  @Column({ type: DataType.DATE, allowNull: true })
  declare deactivatedAt: Date | null;

  declare createdAt: Date;
  declare updatedAt: Date;
  declare deletedAt: Date | null;
}
