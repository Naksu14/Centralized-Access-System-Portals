import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { SystemDetail } from './system-detail.entity';

@Entity('system_credentials')
export class SystemCredential {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'int' })
  systemDetailId!: number;

  @ManyToOne(() => SystemDetail, (systemDetail) => systemDetail.credentials, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'systemDetailId' })
  systemDetail!: SystemDetail;

  @Column({ type: 'varchar', length: 255 })
  label!: string;

  @Column({ type: 'varchar', length: 100, default: 'user' })
  visibleToRole!: string;

  @Column({ type: 'varchar', length: 255, select: false })
  usernameEncrypted!: string;

  @Column({ type: 'varchar', length: 500, select: false })
  passwordEncrypted!: string;

  @Column({ type: 'text', nullable: true })
  note!: string;

  @Column({ type: 'int', default: 0 })
  sortOrder!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}