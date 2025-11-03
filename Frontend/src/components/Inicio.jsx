import '../styles/Inicio.css';

export function Inicio({ user, onLogout}) {

  return (
    <div className="inicio-container">

      <section className="hero">
        <div className="hero-head">
          <div className="hero-title">
            <span className="logo">🥐</span>
            <h1>Panadería Tía Chocha</h1>
          </div>
          <p className="hero-sub">
            Bienvenido{user?.nombre ? `, ${user.nombre}` : ''}. Gestioná pedidos y operaciones del día.
          </p>
        </div>

        <div className="features">
          <span className="chip">Masa madre</span>
          <span className="chip">Café de especialidad</span>
          <span className="chip">Respuesta rápida</span>
          <span className="chip">Pagos seguros</span>
        </div>
      </section>

      {/* Section 2: Acciones */}
      <section className="actions">
        <div className="card">
          <h3>Pedidos</h3>
          <p>Controla los pedidos del día.</p>
          <button className="btn primary" onClick={() => window.location.href = '/pedidos'}>Ir a Pedidos</button>
        </div>

        <div className="card">
          <h3>Pagos</h3>
          <p>Registra cobros y métodos de pago.</p>
          <button className="btn primary">Ver Pagos</button>
        </div>

        <div className="card">
          <h3>Almacén</h3>
          <p>Control de stock y materias primas.</p>
          <button className="btn primary">Ver Almacén</button>
        </div>
      </section>

      <footer className="inicio-footer">
        <div className="left">
          <small>© {new Date().getFullYear()} Panadería Tía Chocha — Todos los derechos reservados</small>
        </div>
        {onLogout && (
          <button className="btn ghost" onClick={onLogout}>Salir</button>
        )}
      </footer>
    </div>
  );
}
