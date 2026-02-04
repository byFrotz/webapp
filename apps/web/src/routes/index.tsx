import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute()({
  component: () => (
    <div>
      <h2>Bem-vindo ao Cazamais</h2>
      <p>Plataforma de reservas de coworking</p>
      <a href="/auth/signin">Login</a>
    </div>
  )
});
