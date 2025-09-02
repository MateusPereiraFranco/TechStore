-- techstore_project/init.sql

-- Tabela para armazenar as categorias dos produtos
-- É mais flexível e escalável do que usar um ENUM.
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tabela principal de produtos, agora com relacionamentos e campos mais inteligentes
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    -- Slug é uma URL amigável para o produto, ótima para SEO. Ex: "iphone-15-pro"
    slug VARCHAR(255) NOT NULL UNIQUE,
    -- SKU (Stock Keeping Unit) é um identificador único para controle de estoque
    sku VARCHAR(100) UNIQUE,
    
    description TEXT,
    short_description VARCHAR(255),
    
    -- Modelo de preço mais robusto
    base_price NUMERIC(10, 2) NOT NULL,
    promotional_price NUMERIC(10, 2), -- Pode ser nulo se não houver promoção
    promotion_start_date TIMESTAMP WITH TIME ZONE,
    promotion_end_date TIMESTAMP WITH TIME ZONE,
    
    stock_quantity INTEGER DEFAULT 0,
    
    -- Coluna de chave estrangeira que se relaciona com a tabela 'categories'
    category_id INTEGER REFERENCES categories(id),
    
    -- Booleano para ativar/desativar o produto sem deletá-lo
    is_active BOOLEAN DEFAULT true,
    
    rating NUMERIC(2, 1),
    review_count INTEGER,
    image_url VARCHAR(255),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- CRIAÇÃO DE ÍNDICES PARA OTIMIZAÇÃO DE BUSCAS --
-- Um índice na chave estrangeira acelera MUITO os filtros e JOINs por categoria.
CREATE INDEX idx_products_category_id ON products(category_id);
-- Um índice no slug acelera a busca de produtos pela URL (ex: /produtos/iphone-15-pro).
CREATE INDEX idx_products_slug ON products(slug);


-- INSERINDO DADOS DE EXEMPLO --

-- Primeiro, inserimos as categorias
INSERT INTO categories (name) VALUES ('Smartphones'), ('Computadores'), ('Audio');

-- Agora, inserimos os produtos, usando o ID da categoria correspondente
INSERT INTO products 
(name, slug, sku, short_description, base_price, promotional_price, category_id, rating, review_count, image_url) 
VALUES
('iPhone 15 Pro', 'iphone-15-pro', 'SKU-IPH15P', 'O mais avançado iPhone com chip A17 Pro.', 1299.00, 1199.00, 1, 4.8, 156, 'url_da_imagem_iphone.jpg'),
('MacBook Pro 14"', 'macbook-pro-14', 'SKU-MBP14', 'Laptop profissional com chip M3 Pro.', 2499.00, NULL, 2, 4.9, 89, 'url_da_imagem_macbook.jpg'),
('AirPods Pro (2ª geração)', 'airpods-pro-2', 'SKU-APP2', 'Fones de ouvido sem fio com cancelamento ativo de ruído.', 269.00, 249.00, 3, 4.7, 321, 'url_da_imagem_airpods.jpg');