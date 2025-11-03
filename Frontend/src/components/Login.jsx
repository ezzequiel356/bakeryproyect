import '../styles/Login.css';
import {  useEffect, useState } from 'react';

export function Login({ empleados, setUser }) {
    const [nombre, setNombre] = useState('');
    const [pin, setPin] = useState('');
    const [error, setError] = useState('');
    const [horaActual, setHoraActual] = useState(new Date().toLocaleTimeString());

    const handleSubmit = (e) => {
        e.preventDefault();

        const nombreNorm = nombre.trim().toLowerCase();
        const pinNorm = pin.trim(); // en el input siempre es string

        const encontrado = empleados.find(emp => {
        const empNombre = String(emp.nombre ?? '').trim().toLowerCase();
        const empPinStr = String(emp.pin ?? '').trim(); // por si viene número
        return empNombre === nombreNorm && empPinStr === pinNorm;
        });

        if (!encontrado) {
        setError('Nombre o PIN incorrecto');
        return;
        }

        setError('');
        setUser({
            id_empleado: encontrado.id_empleado,
            nombre: encontrado.nombre
        });
        localStorage.setItem('user', JSON.stringify({
            id_empleado: encontrado.id_empleado,
            nombre: encontrado.nombre
        })); 
    };



  useEffect(() => {
      const intervalo = setInterval(() => {
        setHoraActual(new Date().toLocaleTimeString());
      }, 1000);

      // Limpia el intervalo cuando el componente se desmonta
      return () => clearInterval(intervalo);
    }, []);

  return (
    <div className='login-container'>
      <section>
            <h1>Ingreso de empleados</h1>
            <p className='small-text'>
                Identificá quién está operando hoy en el sistema de la panadería.
            </p>

        

        <form className='form' onSubmit={handleSubmit}>
            <label>Empleado</label>
            <input
                type="text"
                value={nombre}
                placeholder="Nombre"
                onChange={(e) => setNombre(e.target.value)}
            />
            <p className="small-text">Escribe tu nombre.</p>


            <label>PIN</label>
            <div className="pin-container">
                <input
                    type="password"
                    value={pin}
                    maxLength={4}
                    placeholder="****"
                    inputMode="numeric"
                    onChange={(e) => setPin(e.target.value)}
                />
            </div>
            <p className="small-text">
                Tu PIN no es una contraseña de internet, es solo para identificarte en el local.
            </p>

            <button type="submit">Ingresar</button>

            {error && <p className='error'>{error}</p>}
        </form>

        <div className="clock">
            <p>Hora actual: {horaActual}</p>
        </div>

      </section>
    </div>
  );
}
