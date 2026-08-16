import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthService } from '../auth.service';
import { PERMMISIONS_KEY } from '../decorators/permissions.decorator';
import { InjectRepository } from '@nestjs/typeorm';
import { Address } from '../../address/entities/address.entity';
import { Repository } from 'typeorm';

@Injectable()
export class permissionsGuard implements CanActivate {
  constructor(
    @InjectRepository(Address)
    private readonly addressRepository: Repository<Address>,
    private reflector: Reflector,
    private authService: AuthService,
  ) {}
  async canActivate(context: ExecutionContext) {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMMISIONS_KEY,
      [context.getClass(), context.getHandler()],
    );

    if (!requiredPermissions) return true;

    const request = context.switchToHttp().getRequest();
    const userId = request.user.userId;

    const userPermission = await this.authService.getUserPermission(userId);

    const hasPermissions = requiredPermissions.every((permission) =>
      userPermission.includes(this.cleanOwn(permission)),
    );

    if (!hasPermissions)
      throw new ForbiddenException(
        'You do not have permission to perform this action.',
      );

    for (const permission of requiredPermissions) {
      if (permission.endsWith(':own')) {
        const [resource, action] = permission.split(':');
        const paramId = request.params['id'];

        const isOwner = await this.checkOwnership(resource, userId, paramId);
        if (isOwner) return true;
        else
          throw new ForbiddenException(
            'You can only perform this action on resources that you own.',
          );
      }
    }
    return true;
  }

  private cleanOwn(str: string): string {
    if (str.endsWith(':own')) {
      return str.slice(0, -4);
    }
    return str;
  }

  private async checkOwnership(
    resource: string,
    userId: number,
    resourceId: number,
  ) {
    if (resource == 'address') {
      const address = await this.addressRepository.findOne({
        where: { id: resourceId },
        relations: ['user'],
      });
      if (!address) return false;
      return address.user.id == userId;
    }
    return false;
  }
}
