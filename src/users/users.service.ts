import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import Role from './enum/userRole';
import * as bcrypt from 'bcrypt';
@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto) {
    const alreadyUser = await this.findOneByMobile(createUserDto.mobile, true);
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    createUserDto.password = hashedPassword;

    if (!alreadyUser) {
      const newUser = this.userRepository.create(createUserDto);

      return await this.userRepository.save(newUser);
    } else
      throw new BadRequestException('user with this number already exists');
  }

  async findAll(role?: Role, limit: number = 10, page: number = 1) {
    const query = this.userRepository.createQueryBuilder('users');

    if (role) {
      query.where('role= :role', { role });
    }

    query.skip((page - 1) * limit).take(limit);

    return await query.getMany();
  }

  async findOne(id: number): Promise<User> {
    const user = await this.userRepository.findOneBy({ id });

    if (!user) throw new NotFoundException(`user ${id} not found`);

    return user;
  }

  async findUserByPermission(userId: number): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['roles', 'roles.permissions', 'permissions'],
    });

    if (!user) throw new NotFoundException(`user ${userId} not found`);

    return user;
  }

  async addRole(userId, role) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['roles'],
    });
    user.roles.push(role);
    return this.userRepository.save(user);
  }

  async removeRole(userId: number, roleId: number) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['roles'],
    });
    user.roles = user.roles.filter((r) => r.id !== roleId);
    return this.userRepository.save(user);
  }

  async findOneByMobile(mobile: string, checkExist: boolean = false) {
    const user = await this.userRepository.findOneBy({ mobile });

    if (!checkExist)
      if (!user) throw new NotFoundException(`user ${mobile} not found`);

    return user;
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    const user = await this.findOne(id);

    try {
      await this.userRepository.update(id, {
        display_name: updateUserDto.display_name,
        role: updateUserDto.role,
      });

      return user;
    } catch {
      throw new BadRequestException('Error updating user');
    }
  }

  async addProductToBasket(userId, product) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['basket_items'],
    });

    user.basket_items.push(product);
    return await this.userRepository.save(user);
  }

  async removeProductFromBasket(userId: number, product): Promise<void> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['basket_items'],
    });
    if (!user) throw new NotFoundException(`user ${userId} not found`);

    const productIndex = user.basket_items.findIndex(
      (item) => item.id === product.id,
    );
    if (productIndex === -1)
      throw new NotFoundException(`product ${product.id} not found in basket`);

    user.basket_items.splice(productIndex, 1);
    await this.userRepository.save(user);
  }

  async remove(id: number): Promise<void> {
    const result = await this.userRepository.delete(id);

    if (result.affected === 0)
      throw new NotFoundException(`user ${id} not found`);
  }

  async addPermission(userId, permission) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['permissions'],
    });
    user.permissions.push(permission);
    return this.userRepository.save(user);
  }
}
