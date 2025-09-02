// backend/test/products.e2e-spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';
import { getRepositoryToken } from '@nestjs/typeorm'; // Importe isso
import { Category } from '../src/categories/entities/category.entity'; // Importe isso
import { Product } from './../src/products/entities/product.entity'; // Importe isso
import { Repository } from 'typeorm';

describe('ProductsController (e2e)', () => {
  let app: INestApplication;
  let categoryRepository: Repository<Category>;
  let productRepository: Repository<Product>;
  const apiKey = 'test-api-key';

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    categoryRepository = moduleFixture.get<Repository<Category>>(getRepositoryToken(Category));
    productRepository = moduleFixture.get<Repository<Product>>(getRepositoryToken(Product));
    await app.init();
  });

  beforeEach(async () => {
    await productRepository.query('TRUNCATE TABLE "products" RESTART IDENTITY CASCADE;');
    await categoryRepository.query('TRUNCATE TABLE "categories" RESTART IDENTITY CASCADE;');
  });

  afterAll(async () => {
    await app.close();
  });

  it('/products (GET)', () => {
    return request(app.getHttpServer())
      .get('/products')
      .expect(200)
      .expect('Content-Type', /json/)
      .then((response) => {
        expect(response.body).toBeInstanceOf(Array);
      });
  });
  
  it('should return an array with one product after it is created', async () => {
    // 1. Arrange (Preparar): Crie o cenário necessário.
    // Primeiro, crie uma categoria.
    const category = await categoryRepository.save({ name: 'Livros' });
    // Depois, crie um produto associado a essa categoria.
    await productRepository.save({
        name: 'O Guia do Mochileiro das Galáxias',
        slug: 'o-guia-do-mochileiro-das-galaxias',
        basePrice: 42,
        category: category,
    });

    // 2. Act (Agir): Faça a requisição GET.
    const response = await request(app.getHttpServer())
        .get('/products')
        .expect(200);

    // 3. Assert (Verificar): Confira se o resultado é o esperado.
    expect(response.body).toBeInstanceOf(Array);
    expect(response.body).toHaveLength(1); // Esperamos um array com 1 item
    expect(response.body[0].name).toEqual('O Guia do Mochileiro das Galáxias');
    expect(response.body[0].category.name).toEqual('Livros');
});

  describe('/products (POST)', () => {
    it('should create a product when given a valid API key', async () => {
      const category = await categoryRepository.save({ name: 'Eletrônicos' });
      const productDto = {
        name: 'E2E Test Product',
        slug: 'e2e-test-product',
        basePrice: 250,
        categoryId: category.id,
      };

      return request(app.getHttpServer())
        .post('/products')
        .set('x-api-key', apiKey) // <-- Enviando nossa chave de segurança
        .send(productDto)
        .expect(201)
        .then((response) => {
          // Assert
            // A resposta não terá 'categoryId', mas sim um objeto 'category'
            expect(response.body.id).toBeDefined();
            expect(response.body.name).toEqual(productDto.name);
            expect(response.body.slug).toEqual(productDto.slug);
            
            // Esta é a verificação correta para o relacionamento!
            expect(response.body.category).toBeDefined();
            expect(response.body.category.id).toEqual(category.id);
        });
    });

    it('should fail with 401 Unauthorized if API key is invalid or missing', () => {
        const productDto = { name: 'Fail Product', slug: 'fail-product', basePrice: 10 };
        return request(app.getHttpServer())
          .post('/products')
          .send(productDto)
          .expect(401);
      });
  });
});