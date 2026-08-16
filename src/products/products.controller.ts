import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Res,
  HttpStatus,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Response } from 'express';
import { ProductBookmarkDto } from './dto/product-bookmark.dto';
import { ApiBearerAuth } from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator';
import { RedisService } from '../redis/redis.service';

@Controller('products')
@ApiBearerAuth()
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
    private redisService: RedisService,
  ) {}

  @Post()
  async create(
    @Body() createProductDto: CreateProductDto,
    @Res() res: Response,
  ) {
    const product = await this.productsService.create(createProductDto);

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: product,
      message: 'Product created successfully',
    });
  }

  @Post('product-bookmark')
  async productBookmark(
    @Body() productBookmarkDto: ProductBookmarkDto,
    @Res() res: Response,
  ) {
    const BookmarkData = await this.productsService.toggleBookmark(
      productBookmarkDto.user_id,
      productBookmarkDto.product_id,
    );

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: BookmarkData,
      message: 'Product bookmark toggled successfully',
    });
  }

  @Post('add-item-to-basket')
  async addItemToBasket(
    @Body() productBookmark: ProductBookmarkDto,
    @Res() res: Response,
  ) {
    const BookmarkData = await this.productsService.addItemToBasket(
      productBookmark.user_id,
      productBookmark.product_id,
    );

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: BookmarkData,
      message: 'Item added to basket successfully',
    });
  }

  @Post('remove-item-from-basket')
  async removeItemFromBasket(
    @Body() productBookmark: ProductBookmarkDto,
    @Res() res: Response,
  ) {
    await this.productsService.removeItemFromBasket(
      productBookmark.user_id,
      productBookmark.product_id,
    );
    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      message: 'Item removed from basket successfully',
    });
  }

  @Get()
  @Public()
  async findAll(@Res() res: Response) {
    const cacheProducts = await this.redisService.get('getlist:products');
    let products = [];
    if (cacheProducts) {
      products = JSON.parse(cacheProducts);
      console.log('get products from redis cache');
    } else {
      products = await this.productsService.findAll();
      await this.redisService.set(
        'getlist:products',
        JSON.stringify(products),
        1800,
      );
      console.log('get products from database...');
    }

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: products,
      message: 'Products fetched successfully',
    });
  }

  @Public()
  @Get('reset-cache')
  async resetCache() {
    await this.redisService.del('getlist:products');
  }

  @Get(':id')
  async findOne(@Param('id') id: number, @Res() res: Response) {
    const product = await this.productsService.findOne(+id);

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: product,
      message: 'Product fetched successfully',
    });
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateProductDto: UpdateProductDto,
    @Res() res: Response,
  ) {
    const product = await this.productsService.update(+id, updateProductDto);

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: product,
      message: 'Product updated successfully',
    });
  }
}
