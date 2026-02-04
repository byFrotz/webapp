import { ServerContext } from '../context';

type Role = 'member' | 'staff' | 'admin';

export class ForbiddenError extends Error {
  statusCode = 403;
  code = 'FORBIDDEN';

  constructor(message: string) {
    super(message);
    this.name = 'ForbiddenError';
  }
}

export function requireRole(...roles: Role[]) {
  return async (context: ServerContext) => {
    const userRole = context.user.role as Role;

    if (!roles.includes(userRole)) {
      throw new ForbiddenError(
        `This action requires one of: ${roles.join(', ')}`
      );
    }
  };
}
