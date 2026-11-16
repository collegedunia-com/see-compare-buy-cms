import { Column, DataType, Model, Table } from 'sequelize-typescript';
@Table({ tableName: 'activity_logs', underscored: true, timestamps: true })
export class ActivityLog extends Model {
  @Column({
    type: DataType.INTEGER.UNSIGNED,
    primaryKey: true,
    autoIncrement: true,
  })
  declare id: number;
  @Column({ type: DataType.TEXT }) declare body: string;
  @Column({ type: DataType.TEXT }) declare message: string;
  @Column({ type: DataType.STRING(10) }) declare method: string;
  @Column({ type: DataType.STRING(2048) }) declare url: string;
  @Column({ type: DataType.STRING(45) }) declare ip_address: string;
}
