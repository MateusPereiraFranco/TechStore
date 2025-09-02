// backend/src/common/guards/api-key.guard.ts
import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Observable } from 'rxjs';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const keyFromHeader = request.headers['x-api-key'];

    const validKey = this.configService.get<string>('API_KEY');

    if (keyFromHeader === validKey) {
      return true;
    }

    throw new UnauthorizedException('Chave de API inválida ou não fornecida.');
  }
}