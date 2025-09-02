// backend/src/products/products.service.ts

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Category } from '../categories/entities/category.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  async create(createProductDto: CreateProductDto): Promise<Product> {
    const category = await this.categoryRepository.findOneBy({ id: createProductDto.categoryId });

    if (!category) {
      throw new NotFoundException(`Category with ID "${createProductDto.categoryId}" not found`);
    }

    const product = this.productRepository.create({
      ...createProductDto,
      category,
    });
    
    return this.productRepository.save(product);
  }

  findAll(): Promise<Product[]> {
    return this.productRepository.find({
      relations: ['category'],
    });
  }

  // A CORREÇÃO ESTÁ AQUI: Remova o '| null' da promessa
  async findOne(id: number): Promise<Product> { 
    const product = await this.productRepository.findOne({
      where: { id },
      relations: ['category'],
    });

    // Esta lógica já garante que, se o produto não existir, a função para aqui
    if (!product) {
        throw new NotFoundException(`Product with ID "${id}" not found`);
    }
    // Portanto, o que é retornado é SEMPRE um 'Product', nunca 'null'
    return product;
  }

  async update(id: number, updateProductDto: UpdateProductDto): Promise<Product> {
    const product = await this.productRepository.preload({
      id: id,
      ...updateProductDto,
    });
    if (!product) {
      throw new NotFoundException(`Produto com o ID ${id} não encontrado.`);
    }
    return this.productRepository.save(product);
  }

  async remove(id: number): Promise<void> {
    // Agora o TypeScript sabe que 'findOne' retorna 'Promise<Product>'
    const product = await this.findOne(id); 
    // E, portanto, a variável 'product' é do tipo 'Product', e o erro some!
    await this.productRepository.remove(product);
  }
}