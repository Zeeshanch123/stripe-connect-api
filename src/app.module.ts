import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { StripeModule } from './stripe/stripe.module';
import { StripeConnectController } from './stripe/stripe-connect.controller';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';


@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        url: config.get<string>('LOCAL_DB_URL'), // For Development
        entities: [__dirname + '/**/*.entity{.ts,.js}'], //it works
        synchronize: true, // Set to true in development level for developers;
        autoLoadEntities: true,
      }),
    }),
    StripeModule],
  controllers: [AppController],
  providers: [AppService],
  exports: [],
})
export class AppModule { }
