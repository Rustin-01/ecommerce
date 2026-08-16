import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  Post,
  Res,
  UseFilters,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { Response } from 'express';
import { Public } from './decorators/public.decorator';
import { ApiBearerAuth } from '@nestjs/swagger';
import { RoleDto } from './dto/role.dto';
import { RoleToUserDto } from './dto/role-to-user.dto';
import { PermissionDto } from './dto/permission.dto';
import { PermissionToRoleDto } from './dto/permission-to-role.dto';
import { PermissionToUserDto } from './dto/permission-to-user.dto';
import { HttpExceptionFilter } from 'src/exception/http.exception';

@Controller('auth')
// @UseFilters(HttpExceptionFilter)
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  @Public()
  async register(@Body() registerDto: RegisterDto) {
    const register = await this.authService.register(
      registerDto.mobile,
      registerDto.password,
      registerDto.display_name,
    );

    return register;
  }
  @Post('login')
  @Public()
  async login(@Body() loginDto: LoginDto) {
    const login = await this.authService.login(
      loginDto.mobile,
      loginDto.password,
    );

    return login;
  }

  @Post('role')
  @ApiBearerAuth()
  async createRole(@Body() createRole: RoleDto) {
    const role = this.authService.createRole(createRole.name);
    return role;
  }

  @Post('role/append-to-user')
  @ApiBearerAuth()
  async addRoleToUser(@Body() roleToUser: RoleToUserDto) {
    const role = this.authService.addRoleToUser(
      roleToUser.user_id,
      roleToUser.role_id,
    );
    return role;
  }

  @Post('role/remove-from-user')
  @ApiBearerAuth()
  async removeRoleFromUser(@Body() roleToUser: RoleToUserDto) {
    const role = this.authService.removeRoleFromUser(
      roleToUser.user_id,
      roleToUser.role_id,
    );
    return role;
  }

  @Get('role/get-user-roles/:user_id')
  @ApiBearerAuth()
  async getUserRoles(@Param('user_id') user_id: number) {
    const role = this.authService.getUserRoles(user_id);
    return role;
  }

  @Post('permission')
  @ApiBearerAuth()
  async createPermission(@Body() createPermission: PermissionDto) {
    if (Array.isArray(createPermission.name)) {
      const createdPermissions = [];
      createPermission.name.forEach((p) => {
        this.authService.createPermission(p);
        createdPermissions.push(p);
      });
      return createdPermissions;
    } else {
      const permission = this.authService.createPermission(
        createPermission.name,
      );
      return permission;
    }
  }

  @Post('permission/append-to-role')
  @ApiBearerAuth()
  async addPermissionToRole(@Body() permissionToRole: PermissionToRoleDto) {
    const role = this.authService.addPermissionToRole(
      permissionToRole.permission_id,
      permissionToRole.role_id,
    );
    return role;
  }

  @Get('permission/get-role-permissions/:role_id')
  @ApiBearerAuth()
  async getRolePermissions(@Param('role_id') role_id: number) {
    const role = this.authService.getRolePermissions(role_id);
    return role;
  }

  @Post('permission/append-to-user')
  @ApiBearerAuth()
  async addPermissionToUser(@Body() permissionToUser: PermissionToUserDto) {
    const permission = this.authService.addPermissionToUser(
      permissionToUser.user_id,
      permissionToUser.permission_id,
    );
    return permission;
  }

  @Get('permission/get-user-permission/:user_id')
  @ApiBearerAuth()
  async getUserPermissions(@Param('user_id') user_id: number) {
    const permissions = this.authService.getUserPermission(user_id);
    return permissions;
  }
}
