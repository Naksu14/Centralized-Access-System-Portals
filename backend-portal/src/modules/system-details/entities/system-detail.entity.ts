import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { SystemCredential } from './system-credential.entity';

@Entity('system_details')
export class SystemDetail {
	@PrimaryGeneratedColumn()
	id: number;

	@Column({ type: 'varchar', length: 255 })
	systemName: string;

	@Column({ type: 'int' })
	groupId: number;

	@Column({ type: 'varchar', length: 500 })
	link: string;

	@Column({ type: 'text', nullable: true })
	description: string;

	@Column({ type: 'varchar', length: 500, nullable: true })
	logo: string;

	@OneToMany(() => SystemCredential, (credential) => credential.systemDetail)
	credentials?: SystemCredential[];

	@CreateDateColumn()
	createdAt: Date;

	@UpdateDateColumn()
	updatedAt: Date;
}
