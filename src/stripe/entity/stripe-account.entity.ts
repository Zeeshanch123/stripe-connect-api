import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('stripe_accounts')
export class StripeAccount {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: string;

  @Column()
  stripeAccountId: string;

  @CreateDateColumn()
  createdAt: Date;
}
