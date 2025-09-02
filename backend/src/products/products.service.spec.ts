// backend/src/products/products.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductsService } from './products.service';
import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';

// Criamos um "mock" (simulação) do nosso ProductRepository.
// Ele terá os mesmos métodos que o repositório real, mas podemos controlar o que eles fazem.
const mockProductRepository = {
  create: jest.fn(),
  save: jest.fn(),
  find: jest.fn(),
  findOneBy: jest.fn(),
  preload: jest.fn(),
  delete: jest.fn(),
};

describe('ProductsService', () => {
  let service: ProductsService;
  let repository: Repository<Product>;

  // `beforeEach` é executado antes de cada teste ('it').
  beforeEach(async () => {
    // Criamos um módulo de teste leve, específico para o ProductsService.
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          // Quando o NestJS procurar pelo 'Repository<Product>', nós forneceremos nosso mock.
          provide: getRepositoryToken(Product),
          useValue: mockProductRepository,
        },
      ],
    }).compile();

    // Pegamos a instância do nosso service e do nosso repositório mockado.
    service = module.get<ProductsService>(ProductsService);
    repository = module.get<Repository<Product>>(getRepositoryToken(Product));

    // Limpamos o histórico de chamadas do mock antes de cada teste
    jest.clearAllMocks();
  });

  // Teste 1: Garante que o serviço foi criado corretamente.
  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // Teste 2: Testa o método 'create'.
  describe('create', () => {
    it('should create a new product and return it', async () => {
      const createProductDto: CreateProductDto = {
        name: 'Test Product',
        slug: 'test-product',
        basePrice: 100,
      };
      
      const expectedProduct = { id: 1, ...createProductDto };

      // Dizemos ao nosso mock o que fazer quando seus métodos forem chamados.
      mockProductRepository.create.mockReturnValue(createProductDto); // Quando create() for chamado, retorne o DTO.
      mockProductRepository.save.mockResolvedValue(expectedProduct);   // Quando save() for chamado, retorne o produto final.

      // Chamamos o método que queremos testar.
      const result = await service.create(createProductDto);

      // Verificamos se o resultado é o esperado.
      expect(result).toEqual(expectedProduct);
      
      // Verificamos se os métodos do repositório foram chamados corretamente.
      expect(mockProductRepository.create).toHaveBeenCalledWith(createProductDto);
      expect(mockProductRepository.save).toHaveBeenCalledWith(createProductDto);
    });
  });

  // Teste 3: Testa o método 'findOne'.
  describe('findOne', () => {
    it('should find and return a product by ID', async () => {
      const productId = 1;
      const expectedProduct = { id: productId, name: 'Found Product', slug: 'found-product', basePrice: 100 };

      // Configuramos o mock para retornar nosso produto esperado quando findOneBy for chamado.
      mockProductRepository.findOneBy.mockResolvedValue(expectedProduct);

      const result = await service.findOne(productId);

      expect(result).toEqual(expectedProduct);
      expect(mockProductRepository.findOneBy).toHaveBeenCalledWith({ id: productId });
    });
  });
});