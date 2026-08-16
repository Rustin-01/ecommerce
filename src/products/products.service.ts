import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from './entities/product.entity';
import { In, Repository } from 'typeorm';
import { Category } from '../categories/entities/category.entity';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductBookmark } from './entities/product-bookmark.entity';
import { UsersService } from '../users/users.service';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(ProductBookmark)
    private readonly productBookmarkRepository: Repository<ProductBookmark>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    private readonly usersService: UsersService,
  ) {}
  async create(createProductDto: CreateProductDto): Promise<Product> {
    const { title, price, description, stock, categoryIds } = createProductDto;

    const product = this.productRepository.create({
      title,
      price,
      description,
      stock,
    });

    if (categoryIds) {
      const categories = await this.categoryRepository.findBy({
        id: In(categoryIds),
      });
      product.categories = categories;
    }
    return this.productRepository.save(product);
  }

  async update(
    id: number,
    updateProductDto: UpdateProductDto,
  ): Promise<Product> {
    const { title, price, description, stock, categoryIds } = updateProductDto;

    const product: Product = await this.findOne(id);

    if (title) product.title = title;
    if (price) product.price = price;
    if (description) product.description = description;
    if (stock) product.stock = stock;
    if (categoryIds) {
      const categories: Category[] = await this.categoryRepository.findBy({
        id: In(categoryIds),
      });
      product.categories = categories;
    }
    return this.productRepository.save(product);
  }

  async findAll(): Promise<Product[]> {
    return await this.productRepository.find({ relations: ['categories'] });
  }

  async findOne(id: number): Promise<Product> {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: ['categories'],
    });
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return product;
  }

  async toggleBookmark(
    userId: number,
    productId: number,
  ): Promise<ProductBookmark | void> {
    const user = await this.usersService.findOne(userId);
    const product = await this.productRepository.findOne({
      where: { id: productId },
    });

    if (!user || !product) {
      throw new NotFoundException('User or product not found');
    }

    const existingBookmark = await this.productBookmarkRepository.findOne({
      where: { user: { id: userId }, product: { id: productId } },
    });

    if (existingBookmark)
      return await this.productBookmarkRepository.remove(existingBookmark);
    return await this.productBookmarkRepository.save(
      this.productBookmarkRepository.create({
        user,
        product,
      }),
    );
  }

  async addItemToBasket(userId: number, productId: number) {
    const product = await this.productRepository.findOne({
      where: { id: productId },
    });

    return await this.usersService.addProductToBasket(userId, product);
  }

  async removeItemFromBasket(userId: number, productId: number): Promise<void> {
    const product = await this.productRepository.findOne({
      where: { id: productId },
    });
    await this.usersService.removeProductFromBasket(userId, product);
  }
}
