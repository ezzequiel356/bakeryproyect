import { useEffect, useState } from 'react';
import '../styles/Pedidos.css';

export function Pedidos({ user, onLogout}) {

    const activeUser = user ?? JSON.parse(localStorage.getItem('user') || 'null');

    if (!activeUser) {
    return (
      <div className="pedidos-container">
        <div className="pedidos-inner">
          <section className="pedidos-header">
            <h1>📋 Pedidos</h1>
            <p>Necesitás iniciar sesión para cargar pedidos.</p>
            <button className="btn" onClick={() => (window.location.href = '/')}>
              ← Volver al inicio
            </button>
          </section>
        </div>
      </div>
    );
  }


  const [productos, setProductos] = useState([]);
  const [estados, setEstados] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({
    nombre_cliente: '',
    id_producto: '',
    cantidad: 1,
    id_estado: '',
    fecha_entrega: ''
  });


  const [form, setForm] = useState({
    nombre_cliente: '',
    telefono: '',
    id_producto: '',
    cantidad: 1,
    id_estado: '',
    fecha_entrega: ''
  });



  const abrirEdicion = (row) => {
  setEditId(row.id_pedido);
  setEditForm({
    nombre_cliente: row.cliente,
    id_producto: productos.find(p => p.nombre === row.producto)?.id_producto || '',
    cantidad: row.cantidad,
    id_estado: estados.find(e => e.nombre === row.estado)?.id_estado || form.id_estado,
    fecha_entrega: new Date(row.fecha_entrega).toISOString().slice(0,10)
  });
};


const guardarEdicion = async (id_pedido) => {
  const payload = {
    // mandá solo lo que quieras permitir editar:
    nombre_cliente: editForm.nombre_cliente,
    id_producto: Number(editForm.id_producto),
    cantidad: Number(editForm.cantidad),
    id_estado: Number(editForm.id_estado),
    fecha_entrega: editForm.fecha_entrega
  };

  const res = await fetch(`http://localhost:5000/api/pedidos/${id_pedido}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const out = await res.json().catch(()=> ({}));
  if (!res.ok) {
    alert(out.error || 'No se pudo actualizar');
    return;
  }
  // refrescar lista y salir de edición
  const nuevos = await fetch('http://localhost:5000/api/pedidos').then(r => r.json());
  setPedidos(nuevos);
  setEditId(null);
};

const cancelarEdicion = () => setEditId(null);






  useEffect(() => {
    Promise.all([
      fetch('http://localhost:5000/api/productos').then(r => r.json()),
      fetch('http://localhost:5000/api/estados').then(r => r.json()),
      fetch('http://localhost:5000/api/pedidos').then(r => r.json())
    ]).then(([prod, est, ped]) => {
      setProductos(prod);
      setEstados(est);
      setPedidos(ped);
      const pendiente = est.find(e => e.nombre === 'pendiente');
      setForm(f => ({ ...f, id_estado: pendiente?.id_estado || '' }));
    });
  }, []);

  const onChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const agregarPedido = async (e) => {
    e.preventDefault();
    const body = {
      ...form,
      id_empleado: activeUser.id_empleado,
      id_producto: Number(form.id_producto),
      id_estado: Number(form.id_estado),
      cantidad: Number(form.cantidad)
    };

    console.log('[POST body]', {
    ...form,
    id_empleado: user?.id_empleado,
    id_producto: Number(form.id_producto),
    id_estado: Number(form.id_estado),
    cantidad: Number(form.cantidad)
    });


    const res = await fetch('http://localhost:5000/api/pedidos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    


    const data = await res.json();
    if (res.ok) {
      alert(`Pedido agregado (ID ${data.id_pedido})`);
      const nuevos = await fetch('http://localhost:5000/api/pedidos').then(r => r.json());
      setPedidos(nuevos);
      setForm(f => ({ ...f, nombre_cliente: '', telefono: '', id_producto: '', cantidad: 1, fecha_entrega: '' }));
    } else {
      alert(data.error || 'Error al agregar pedido');
    }
  };

  return (
    <div className="pedidos-container">
      <div className="pedidos-inner">
        <section className="pedidos-header">
            <div className="pedidos-info">
              <h1>📋 Pedidos</h1>
              <p>Empleado activo: <strong>{activeUser.nombre}</strong></p>
            </div>
            {onLogout && (
            <button className="btn ghost salir-btn" onClick={onLogout}>
            Salir
            </button>
            )}
        </section>

        <section className="pedidos-content">
          <form onSubmit={agregarPedido} className="row" style={{ marginBottom: 12 }}>
            <input
              type="text"
              name="nombre_cliente"
              value={form.nombre_cliente}
              onChange={onChange}
              placeholder="Nombre del cliente"
              required
            />
            <input
              type="text"
              name="telefono"
              value={form.telefono}
              onChange={onChange}
              placeholder="Teléfono (opcional)"
            />
            <select name="id_producto" value={form.id_producto} onChange={onChange} required>
              <option value="">Seleccionar producto</option>
              {productos.map(p => (
                <option key={p.id_producto} value={p.id_producto}>{p.nombre}</option>
              ))}
            </select>
            <input
              type="number"
              name="cantidad"
              min="1"
              value={form.cantidad}
              onChange={onChange}
              placeholder="Cantidad"
              required
            />
            <input
              type="date"
              name="fecha_entrega"
              value={form.fecha_entrega}
              onChange={onChange}
              required
            />
            <select name="id_estado" value={form.id_estado} onChange={onChange}>
              {estados.map(e => (
                <option key={e.id_estado} value={e.id_estado}>{e.nombre}</option>
              ))}
            </select>
            <button type="submit" className="btn">Agregar pedido</button>
          </form>

          <table className="table">
            <thead>
              <tr>
                <th>ID Pedido</th>
                <th>Cliente</th>
                <th>Producto</th>
                <th>Cantidad</th>
                <th>Precio Total</th>
                <th>Empleado</th>
                <th>Estado</th>
                <th>Entrega</th>
              </tr>
            </thead>
            <tbody>
                {pedidos.map((p) => {
                    const isEdit = editId === p.id_pedido;
                    return (
                    <tr key={p.id_pedido}>
                        <td>{p.id_pedido}</td>

                        {/* Cliente */}
                        <td>
                        {isEdit ? (
                            <input
                            value={editForm.nombre_cliente}
                            onChange={e => setEditForm(f => ({...f, nombre_cliente: e.target.value}))}
                            />
                        ) : p.cliente}
                        </td>

                        {/* Producto */}
                        <td>
                        {isEdit ? (
                            <select
                            value={editForm.id_producto}
                            onChange={e => setEditForm(f => ({...f, id_producto: e.target.value}))}
                            >
                            <option value="">Producto</option>
                            {productos.map(pr => (
                                <option key={pr.id_producto} value={pr.id_producto}>{pr.nombre}</option>
                            ))}
                            </select>
                        ) : p.producto}
                        </td>

                        {/* Cantidad */}
                        <td>
                        {isEdit ? (
                            <input
                            type="number"
                            min="1"
                            value={editForm.cantidad}
                            onChange={e => setEditForm(f => ({...f, cantidad: e.target.value}))}
                            style={{ width: 80 }}
                            />
                        ) : p.cantidad}
                        </td>

                        {/* Precio Total (solo lectura, el back lo recalcula) */}
                        <td>${Number(p.precio_total).toFixed(2)}</td>

                        {/* Empleado (no lo editamos acá) */}
                        <td>{p.empleado}</td>

                        {/* Estado */}
                        <td>
                        {isEdit ? (
                            <select
                            value={editForm.id_estado}
                            onChange={e => setEditForm(f => ({...f, id_estado: e.target.value}))}
                            >
                            {estados.map(es => (
                                <option key={es.id_estado} value={es.id_estado}>{es.nombre}</option>
                            ))}
                            </select>
                        ) : p.estado}
                        </td>

                        {/* Entrega */}
                        <td>
                        {isEdit ? (
                            <input
                            type="date"
                            value={editForm.fecha_entrega}
                            onChange={e => setEditForm(f => ({...f, fecha_entrega: e.target.value}))}
                            />
                        ) : new Date(p.fecha_entrega).toLocaleDateString()}
                        </td>

                        {/* Acciones */}
                        <td style={{ whiteSpace: 'nowrap' }}>
                        {isEdit ? (
                            <>
                            <button className="btn" onClick={() => guardarEdicion(p.id_pedido)}>Guardar</button>
                            <button className="btn ghost" onClick={cancelarEdicion} style={{ marginLeft: 8 }}>Cancelar</button>
                            </>
                        ) : (
                            <button className="btn ghost" onClick={() => abrirEdicion(p)}>Editar</button>
                        )}
                        </td>
                    </tr>
                    );
                })}
                </tbody>

          </table>
        </section>
      </div>
    </div>
  );
}
