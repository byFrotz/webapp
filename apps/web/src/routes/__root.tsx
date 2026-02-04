import { RootRoute, Outlet } from '@tanstack/react-router';

export const Route = new RootRoute({
  component: () => (
    <div>
      <header>
        <h1>Cazamais</h1>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  )
});
