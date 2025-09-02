// backend/src/common/guards/api-key.guard.spec.ts
import { ConfigService } from '@nestjs/config';
import { ApiKeyGuard } from './api-key.guard';

describe('ApiKeyGuard', () => {
  let guard: ApiKeyGuard;
  let configServiceMock: ConfigService;

  it('should be defined', () => {
    // Criamos um 'mock' simples do ConfigService apenas para o teste
    configServiceMock = {
      get: jest.fn(),
    } as any;

    // Agora passamos o mock para o construtor
    guard = new ApiKeyGuard(configServiceMock);
    expect(guard).toBeDefined();
  });
});