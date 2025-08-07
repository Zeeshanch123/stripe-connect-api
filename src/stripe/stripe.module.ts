import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StripeConnectController } from './stripe-connect.controller';
import { StripeConnectService } from './stripe-connect.service';
import { StripeAccount } from './entity/stripe-account.entity';
import { Transfer } from './entity/transfer.entity';

@Module({
  imports: [TypeOrmModule.forFeature([StripeAccount, Transfer])],
  controllers: [StripeConnectController],
  providers: [StripeConnectService],
})
export class StripeModule { }
