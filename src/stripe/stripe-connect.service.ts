import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import Stripe from 'stripe';
import { StripeAccount } from './entity/stripe-account.entity';
import * as dotenv from 'dotenv';
import { Transfer } from './entity/transfer.entity';
dotenv.config();

@Injectable()
export class StripeConnectService {
    private stripe: Stripe;

    constructor(
        @InjectRepository(StripeAccount)
        private readonly stripeAccountRepo: Repository<StripeAccount>,
        @InjectRepository(Transfer)
        private readonly transferRepo: Repository<Transfer>,
    ) {
        const secretKey = process.env.STRIPE_SECRET_KEY;
        if (!secretKey) {
            throw new Error('STRIPE_SECRET_KEY is not defined in .env');
        }

        this.stripe = new Stripe(secretKey, {
            apiVersion: '2025-07-30.basil',
        });
    }

    async createConnectedAccount(userId: string) {
        const account = await this.stripe.accounts.create({ type: 'express' });

        await this.stripeAccountRepo.save({
            userId,
            stripeAccountId: account.id,
        });

        const accountLink = await this.stripe.accountLinks.create({
            account: account.id,
            refresh_url: process.env.FRONTEND_REFRESH_URL!,
            return_url: process.env.FRONTEND_RETURN_URL!,
            type: 'account_onboarding',
        });

        return {
            accountId: account.id,
            url: accountLink.url,
        };
    }

    async getAccountStatus(userId: string) {
        const account = await this.stripeAccountRepo.findOne({ where: { userId } });
        if (!account) {
            throw new NotFoundException('Stripe account not found for this user');
        }

        const stripeAccount = await this.stripe.accounts.retrieve(account.stripeAccountId);
        //
        // const accountLink = await this.stripe.accountLinks.create({
        //     account: 'acct_1Rt9RGArrX1HgYK7',
        //     refresh_url: 'https://example.com/reauth',
        //     return_url: 'https://example.com/return',
        //     type: 'account_onboarding', // or "account_update"
        // });
        // console.log('🔗 Express Link:', accountLink.url);
        //
        return {
            userId,
            stripeAccountId: stripeAccount.id,
            details_submitted: stripeAccount.details_submitted,
            charges_enabled: stripeAccount.charges_enabled,
            payouts_enabled: stripeAccount.payouts_enabled,
            requirements: stripeAccount.requirements,
        };
    }

    async handleReturn() {
        return {
            message: 'Stripe onboarding complete. You may close this window.',
        };
    }

    async handleRefresh() {
        return {
            message: 'Stripe onboarding was canceled. Please try again.',
        };
    }

    // live mode
    // async createPayout(accountId: string, amount: number) {
    //     try {

    //         const account = await this.stripeAccountRepo.findOne({
    //             where: { stripeAccountId: accountId },
    //         });

    //         if (!account) {
    //             throw new NotFoundException('Connected Stripe account not found');
    //         }

    //         const payout = await this.stripe.payouts.create(
    //             {
    //                 amount,
    //                 currency: 'usd',
    //             },
    //             {
    //                 stripeAccount: accountId,
    //             },
    //         );

    //         return {
    //             message: 'Payout initiated successfully',
    //             payoutId: payout.id,
    //             status: payout.status,
    //         };
    //     } catch (error) {
    //         console.error('Payout error:', error);
    //         throw new Error('Failed to initiate payout: ' + error.message);
    //     }
    // }

    // test mode
    async sendPayout(accountId: string, amount: number) {
        try {
            const account = await this.stripeAccountRepo.findOne({
                where: { stripeAccountId: accountId },
            });

            if (!account) {
                throw new NotFoundException('Connected Stripe account not found');
            }
            const transfer = await this.stripe.transfers.create({
                amount,
                currency: 'usd',
                destination: accountId,
            });

            await this.transferRepo.save({
                stripeTransferId: transfer.id,
                stripeAccountId: transfer.destination,
                amount: transfer.amount,
                currency: transfer.currency,
                destinationPayment: transfer.destination_payment,
                balanceTransactionId: transfer.balance_transaction as string,
                createdAt: new Date(transfer.created * 1000),
                reversed: transfer.reversed,
                sourceType: transfer.source_type,
                livemode: transfer.livemode,
            } as Partial<Transfer>);

            return {
                message: 'Payout simulated and stored successfully.',
                transfer,
            };

        } catch (err) {
            console.error('Payout error:', err);
            throw new Error('Failed to send payout: ' + err.message);
        }
    }

    async getTransfersByAccount(accountId: string) {
        const transfers = await this.transferRepo.find({
            where: { stripeAccountId: accountId },
            order: { createdAt: 'DESC' },
        });

        return transfers;

    }

    async updateConnectAccount(stripeAccountId: string) {
        try {
            // does not work for stripe express dashboard
            // await this.stripe.accounts.update(stripeAccountId, {
            //     individual: {
            //         dob: {
            //             day: 1,
            //             month: 1,
            //             year: 1990,
            //         },
            //         ssn_last_4: '1234',
            //     },
            // });
            // return {
            //     message: 'Update successfully.'
            // };

            const accountLink = await this.stripe.accountLinks.create({
                account: stripeAccountId,
                refresh_url: process.env.FRONTEND_REFRESH_URL!,
                return_url: process.env.FRONTEND_RETURN_URL!,
                type: 'account_onboarding', // or "account_update"
            });
            // account_update is not working
            // console.log('🔗 Express Link:', accountLink.url);
            return {
                message: 'Redirect user to this URL to update their info',
                url: accountLink.url,
            };


        } catch (err) {
            console.error('Update error:', err);
            throw new Error('Failed to Update: ' + err.message);
        }
    }

    async getBalance(accountId: string) {
        const balance = await this.stripe.balance.retrieve({
            stripeAccount: accountId,
        });
        return { balance }
    }

      

}
