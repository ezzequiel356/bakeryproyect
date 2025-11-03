import React, { useEffect, useState } from 'react';
import { Login } from './components/Login';
import { Inicio } from './components/Inicio';
import { Pedidos } from './components/Pedidos';

function App() {
  const [empleados, setEmpleados] = useState([]); // viene de la BD
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });


  useEffect(() => {
    fetch('http://localhost:5000/empleados')
      .then(res => res.json())
      .then(json => {
        // json puede ser un array directo o un objeto { empleados: [...] }
        const data = Array.isArray(json) ? json : json.empleados;
        setEmpleados(Array.isArray(data) ? data : []);
      })
      .catch(err => console.error('Error fetching empleados:', err));
  }, []);


  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
    window.location.href = '/'; // volver al inicio/login
  };

  const path = window.location.pathname; // '/pedidos', '/', etc.

  if (path === '/pedidos') {
    return user
      ? <Pedidos user={user} onLogout={logout} />
      : <Login empleados={empleados} setUser={(u) => {
          setUser(u);
          localStorage.setItem('user', JSON.stringify(u));
        }} />;
  }


  return (
    <div style={{ padding: 20 }}>
      {user
        ? <Inicio user={user} onLogout={() => setUser(null)} />
        : <Login empleados={empleados} setUser={setUser} />
      }  
    </div>
  );
}

export default App;
