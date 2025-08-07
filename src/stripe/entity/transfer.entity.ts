import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Transfer {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    stripeTransferId: string;

    @Column()
    stripeAccountId: string;

    @Column()
    amount: number;

    @Column()
    currency: string;

    @Column({ nullable: true })
    destinationPayment: string;

    @Column()
    balanceTransactionId: string;

    @CreateDateColumn()
    createdAt: Date;

    @Column()
    reversed: boolean;

    @Column()
    sourceType: string;

    @Column()
    livemode: boolean;
}
