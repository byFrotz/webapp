import { Router } from '@tanstack/react-router';

// Import root route
import { Route as RootRoute$ } from './routes/__root';

// Import child routes
import { Route as IndexRoute } from './routes/index';
import { Route as SignInRoute } from './routes/auth.signin';
import { Route as AuthErrorRoute } from './routes/auth.error';
import { Route as DashboardRoute } from './routes/dashboard.index';
import { Route as UnauthorizedRoute } from './routes/unauthorized';

// Build route tree - MUST use addChildren to register routes
const routeTree = RootRoute$.addChildren([
  IndexRoute,
  SignInRoute,
  AuthErrorRoute,
  DashboardRoute,
  UnauthorizedRoute,
]);

// Create router with complete route tree
export const router = new Router({
  routeTree,
  context: {
    session: null,
  },
});

// Register router for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
