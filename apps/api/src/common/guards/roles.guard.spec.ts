import { ForbiddenException, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AccountType, AdminRole } from '@repo/types';
import { RolesGuard } from './roles.guard';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { MIN_ADMIN_ROLE_KEY } from '../decorators/admin-role.decorator';

/** Admin alt rollerinin varsayılan-kapalı (deny-by-default) davranışı. */
describe('RolesGuard', () => {
  function run(options: {
    roles?: AccountType[];
    minAdminRoles?: AdminRole[];
    method: string;
    user?: { accountType: AccountType; role?: AdminRole };
  }): boolean {
    const reflector = new Reflector();
    jest.spyOn(reflector, 'getAllAndOverride').mockImplementation((key: unknown) => {
      if (key === ROLES_KEY) return options.roles;
      if (key === MIN_ADMIN_ROLE_KEY) return options.minAdminRoles;
      return undefined;
    });
    const context = {
      getHandler: () => undefined,
      getClass: () => undefined,
      switchToHttp: () => ({
        getRequest: () => ({
          method: options.method,
          user: options.user && { userId: 'u1', email: 'a@b.c', ...options.user },
        }),
      }),
    } as unknown as ExecutionContext;
    return new RolesGuard(reflector).canActivate(context);
  }

  const admin = (role?: AdminRole) => ({ accountType: AccountType.Admin, role });

  it('observer admin route\'larını okuyabilir', () => {
    expect(
      run({ roles: [AccountType.Admin], method: 'GET', user: admin(AdminRole.Observer) }),
    ).toBe(true);
  });

  it.each(['POST', 'PUT', 'PATCH', 'DELETE'])(
    'observer ve support %s ile admin yazma endpoint\'ine erişemez',
    (method) => {
      for (const role of [AdminRole.Observer, AdminRole.Support]) {
        expect(() =>
          run({ roles: [AccountType.Admin], method, user: admin(role) }),
        ).toThrow(ForbiddenException);
      }
    },
  );

  it('admin ve superadmin yazabilir', () => {
    for (const role of [AdminRole.Admin, AdminRole.SuperAdmin]) {
      expect(run({ roles: [AccountType.Admin], method: 'POST', user: admin(role) })).toBe(true);
    }
  });

  it('rolü olmayan admin hesabı yazamaz', () => {
    expect(() => run({ roles: [AccountType.Admin], method: 'PUT', user: admin() })).toThrow(
      ForbiddenException,
    );
  });

  it('@MinAdminRole açıkça genişletirse support yazabilir (destek talepleri)', () => {
    expect(
      run({
        roles: [AccountType.Admin],
        minAdminRoles: [AdminRole.Support, AdminRole.Admin, AdminRole.SuperAdmin],
        method: 'PUT',
        user: admin(AdminRole.Support),
      }),
    ).toBe(true);
  });

  it('@MinAdminRole daha sıkıysa (yalnız superadmin) admin reddedilir', () => {
    expect(() =>
      run({
        roles: [AccountType.Admin],
        minAdminRoles: [AdminRole.SuperAdmin],
        method: 'POST',
        user: admin(AdminRole.Admin),
      }),
    ).toThrow(ForbiddenException);
  });

  it('admin olmayan hesap admin route\'una giremez', () => {
    expect(() =>
      run({
        roles: [AccountType.Admin],
        method: 'GET',
        user: { accountType: AccountType.Individual },
      }),
    ).toThrow(ForbiddenException);
  });

  it('partner (company) route\'larında yazma kısıtı uygulanmaz', () => {
    expect(
      run({
        roles: [AccountType.Company],
        method: 'POST',
        user: { accountType: AccountType.Company },
      }),
    ).toBe(true);
  });

  it('rol metadatası olmayan route\'lar serbesttir', () => {
    expect(run({ method: 'POST', user: { accountType: AccountType.Individual } })).toBe(true);
  });
});
