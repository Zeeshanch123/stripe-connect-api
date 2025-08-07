import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { StripeConnectService } from './stripe-connect.service';

@Controller('stripe-connect')
export class StripeConnectController {
    constructor(private readonly stripeService: StripeConnectService) { }

    @Get('create-account')
    async createAccount(@Query('userId') userId: string) {
        return this.stripeService.createConnectedAccount(userId);
    }

    @Get('account/:userId')
    async getAccountStatus(@Param('userId') userId: string) {
        return this.stripeService.getAccountStatus(userId);
    }

    @Get('return')
    async returnHandler() {
        return this.stripeService.handleReturn();
    }

    @Get('refresh')
    async refreshHandler() {
        return this.stripeService.handleRefresh();
    }

    // @Post('payout')
    // async createPayout(@Body() body: { accountId: string; amount: number }) {
    //     return this.stripeService.createPayout(body.accountId, body.amount);
    // }

    @Post('payout')
    async createPayout(@Body() body: { accountId: string; amount: number }) {
        const { accountId, amount } = body;
        return this.stripeService.sendPayout(accountId, amount);
    }

    @Get('transfers/:accountId')
    async getTransfers(@Param('accountId') accountId: string) {
        return this.stripeService.getTransfersByAccount(accountId);
    }

    @Post('update-connect-account/:stripeAccountId')
    async updateConnectAccount(@Param('stripeAccountId') stripeAccountId: string) {
        return this.stripeService.updateConnectAccount(stripeAccountId);
    }


    @Get('balance/:accountId')
    async getBalance(@Param('accountId') accountId: string) {
        return this.stripeService.getBalance(accountId);
    }


}
