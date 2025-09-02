// backend/src/common/common.module.ts

import { Module } from '@nestjs/common';
import { ApiKeyGuard } from './guards/api-key/api-key.guard';
import { ConfigModule } from '@nestjs/config'; // Importe o ConfigModule aqui

@Module({
  imports: [ConfigModule], // O ApiKeyGuard depende do ConfigService, então precisamos importar o ConfigModule
  providers: [ApiKeyGuard], // 1. Registra o guard como um provider dentro deste módulo
  exports: [ApiKeyGuard],   // 2. Exporta o guard para que ele possa ser usado em outros módulos
})
export class CommonModule {}