import { Test, TestingModule } from '@nestjs/testing';
import { StripeConnectController } from './stripe-connect.controller';

describe('StripeConnectController', () => {
  let controller: StripeConnectController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [StripeConnectController],
    }).compile();

    controller = module.get<StripeConnectController>(StripeConnectController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
