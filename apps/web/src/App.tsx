import { useState } from 'react'

export default function App() {
  const [count, setCount] = useState(0)

  return (
    <div style={{ fontFamily: 'sans-serif', padding: '2rem' }}>
      <h1>🏢 Bem-vindo ao Cazamais</h1>
      <p>Plataforma de reservas de coworking</p>

      <nav style={{ marginBottom: '2rem' }}>
        <a href="#/" style={{ marginRight: '1rem' }}>Home</a>
        <a href="#/auth/signin">Login</a>
      </nav>

      <section style={{ background: '#f5f5f5', padding: '1rem', borderRadius: '4px' }}>
        <h2>Status do Projeto</h2>
        <ul>
          <li>✅ Database: Neon PostgreSQL</li>
          <li>✅ Schema: 15 tabelas criadas</li>
          <li>✅ Seed: Dados demo populados</li>
          <li>🔄 Web App: React + Vite + TanStack</li>
          <li>⏳ Auth: Next.js Auth (próximo)</li>
        </ul>
      </section>

      <section style={{ marginTop: '2rem' }}>
        <h2>Demo Counter</h2>
        <button onClick={() => setCount(count + 1)}>
          Count is {count}
        </button>
      </section>
    </div>
  )
}
