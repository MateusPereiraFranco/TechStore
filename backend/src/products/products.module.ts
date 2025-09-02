// backend/src/products/products.module.ts

import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { TypeOrmModule } from '@nestjs/typeorm'; // <--- IMPORTE AQUI
import { Product } from './entities/product.entity'; // <--- E AQUI
import { Category } from './../categories/entities/category.entity'; // <--- E AQUI

@Module({
  imports: [TypeOrmModule.forFeature([Product, Category])], // <--- ADICIONE ESTA LINHA
  controllers: [ProductsController],
  providers: [ProductsService],
})
export class ProductsModule {}