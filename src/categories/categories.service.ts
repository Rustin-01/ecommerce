import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Category } from './entities/category.entity';
import { Repository } from 'typeorm';
import { Product } from '../products/entities/product.entity';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}
  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    const category = this.categoryRepository.create(createCategoryDto);
    return await this.categoryRepository.save(category);
  }

  async findAll(): Promise<Category[]> {
    return await this.categoryRepository.find({ relations: ['products'] });
  }

  async findOne(id: number): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { id },
      relations: ['products'],
    });
    if (!category) {
      throw new NotFoundException(`Category with id ${id} not found`);
    }
    return category;
  }

  async removeOnly(id: number): Promise<void> {
    const category: Category = await this.findOne(id);

    category.products = [];
    await this.categoryRepository.save(category);
    await this.categoryRepository.remove(category);
  }

  async safeRemove(id: number): Promise<void> {
    const category: Category = await this.findOne(id);
    if (category.products.length > 0) {
      throw new BadRequestException(`Category with id ${id} has products`);
    }
    await this.categoryRepository.remove(category);
  }

  async remove(id: number): Promise<void> {
    const category: Category = await this.findOne(id);

    await this.productRepository.remove(category.products);
    await this.categoryRepository.remove(category);
  }
}
