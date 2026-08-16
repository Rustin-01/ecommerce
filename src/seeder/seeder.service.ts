import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Permission } from '../auth/entities/permission.entity';
import { Role } from '../auth/entities/role.entity';
import { In, Repository } from 'typeorm';

@Injectable()
// implements OnApplicationBootstrap
export class SeederService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
  ) {}
  //   async onApplicationBootstrap() {
  //     await this.seedPermissionAndRole();
  //   }
  async seedPermissionAndRole() {
    const permissions = [
      'user:create',
      'user:read',
      'user:edit',
      'user:update',
      'user:report',
      'address:create',
      'address:read',
      'address:edit',
      'address:update',
      'product:create',
      'product:read',
      'product:edit',
    ];

    for (const permName of permissions) {
      const permission = await this.permissionRepository.findOne({
        where: { name: permName },
      });
      if (!permission) {
        const perm = this.permissionRepository.create({
          name: permName,
        });
        await this.permissionRepository.save(perm);
      }
    }

    const roles = [
      { name: 'admin', permissions: permissions },
      { name: 'manager', permissions: [] },
      { name: 'user', permissions: [] },
    ];

    for (const roleObj of roles) {
      const role = await this.roleRepository.findOne({
        where: { name: roleObj.name },
      });
      const permissions_data = await this.permissionRepository.findBy({
        name: In(roleObj.permissions),
      });

      if (!role) {
        const rol = this.roleRepository.create({
          name: roleObj.name,
          permissions: permissions_data,
        });
        await this.roleRepository.save(rol);
      } else {
        role.permissions = permissions_data;
        await this.roleRepository.save(role);
      }
    }
  }
}
