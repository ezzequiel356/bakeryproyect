const express = require('express');
const mysql = require('mysql');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// 🔹 Conexión
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'bakeryproyect'
});

db.connect((err) => {
  if (err) console.error('❌ Error al conectar a la BD:', err);
  else console.log('✅ Conectado a MySQL');
});

// 🔹 Ruta test
app.get('/', (_, res) => res.send('API corriendo...'));

// 🔹 Empleados
app.get('/empleados', (_, res) => {
  db.query('SELECT * FROM empleados', (err, data) => {
    if (err) return res.status(500).json(err);
    res.json(data);
  });
});

// 🔹 Productos
app.get('/api/productos', (_, res) => {
  db.query('SELECT * FROM productos', (err, data) => {
    if (err) return res.status(500).json(err);
    res.json(data);
  });
});

// 🔹 Estados
app.get('/api/estados', (_, res) => {
  db.query('SELECT * FROM estados', (err, data) => {
    if (err) return res.status(500).json(err);
    res.json(data);
  });
});

// 🔹 Pedidos (GET)
app.get('/api/pedidos', (_, res) => {
  const sql = `
    SELECT p.id_pedido, c.nombre AS cliente, pr.nombre AS producto, d.cantidad,
           d.precio_total, e.nombre AS empleado, es.nombre AS estado, p.fecha_entrega
    FROM pedidos p
    JOIN clientes c ON p.id_cliente = c.id_cliente
    JOIN empleados e ON p.id_empleado = e.id_empleado
    JOIN estados es ON p.id_estado = es.id_estado
    JOIN detalle_pedido d ON p.id_pedido = d.id_pedido
    JOIN productos pr ON d.id_producto = pr.id_producto
    ORDER BY p.id_pedido DESC
  `;
  db.query(sql, (err, data) => {
    if (err) return res.status(500).json(err);
    res.json(data);
  });
});

// 🔹 Pedidos (POST)
app.post('/api/pedidos', (req, res) => {
  const { nombre_cliente, telefono, id_empleado, id_estado, id_producto, cantidad, fecha_entrega } = req.body;

  if (!nombre_cliente || !id_empleado || !id_producto || !cantidad || !fecha_entrega) {
    return res.status(400).json({ error: 'Faltan datos requeridos' });
  }

  db.query('SELECT id_cliente FROM clientes WHERE nombre = ?', [nombre_cliente], (err, result) => {
    if (err) return res.status(500).json(err);

    const continuar = (id_cliente) => {
      db.query('SELECT precio FROM productos WHERE id_producto = ?', [id_producto], (err, prod) => {
        if (err) return res.status(500).json(err);
        if (prod.length === 0) return res.status(404).json({ error: 'Producto no encontrado' });

        const precio_unitario = prod[0].precio;
        const precio_total = precio_unitario * cantidad;

        const q1 = 'INSERT INTO pedidos (id_cliente, id_empleado, id_estado, fecha_entrega) VALUES (?, ?, ?, ?)';
        db.query(q1, [id_cliente, id_empleado, id_estado || 1, fecha_entrega], (err, pedidoRes) => {
          if (err) return res.status(500).json(err);
          const id_pedido = pedidoRes.insertId;

          const q2 = 'INSERT INTO detalle_pedido (id_pedido, id_producto, cantidad, precio_unitario, precio_total) VALUES (?, ?, ?, ?, ?)';
          db.query(q2, [id_pedido, id_producto, cantidad, precio_unitario, precio_total], (err) => {
            if (err) return res.status(500).json(err);
            res.json({ message: 'Pedido agregado correctamente', id_pedido });
          });
        });
      });
    };

    if (result.length > 0) {
      continuar(result[0].id_cliente);
    } else {
      db.query('INSERT INTO clientes (nombre, telefono) VALUES (?, ?)', [nombre_cliente, telefono || null], (err, resCli) => {
        if (err) return res.status(500).json(err);
        continuar(resCli.insertId);
      });
    }
  });
});

// PUT: actualizar un pedido existente
app.put('/api/pedidos/:id', (req, res) => {
  const id_pedido = Number(req.params.id);
  const {
    nombre_cliente,  // opcional (si cambia el cliente)
    telefono,        // opcional
    id_producto,     // opcional
    cantidad,        // opcional
    id_estado,       // opcional
    fecha_entrega    // opcional
  } = req.body;

  if (!id_pedido) return res.status(400).json({ error: 'id_pedido inválido' });

  // util: continuación en cadena
  const continuar = () => {
    // si cambian producto o cantidad hay que recalcular precios
    const recalcPrecio = (done) => {
      if (!id_producto && !cantidad) return done(); // nada que recalcular
      const qProd = 'SELECT precio FROM productos WHERE id_producto = ?';
      const pid = id_producto ? id_producto : undefined;

      db.query(qProd, [id_producto], (err, r) => {
        if (err) return res.status(500).json(err);
        if (!r.length) return res.status(404).json({ error: 'Producto no encontrado' });

        const precio_unitario = r[0].precio;

        // Traigo la cantidad actual si no vino en body
        const qCant = 'SELECT cantidad FROM detalle_pedido WHERE id_pedido = ?';
        db.query(qCant, [id_pedido], (err2, rc) => {
          if (err2) return res.status(500).json(err2);
          const cant = cantidad ? Number(cantidad) : Number(rc[0]?.cantidad || 1);
          const precio_total = precio_unitario * cant;

          const qUpdDetalle = `
            UPDATE detalle_pedido
            SET id_producto = COALESCE(?, id_producto),
                cantidad = ?,
                precio_unitario = ?,
                precio_total = ?
            WHERE id_pedido = ?
          `;
          db.query(qUpdDetalle,
            [id_producto || null, cant, precio_unitario, precio_total, id_pedido],
            (err3) => {
              if (err3) return res.status(500).json(err3);
              done();
            }
          );
        });
      });
    };

    const updateCabecera = (done) => {
      const qCab = `
        UPDATE pedidos
        SET id_estado = COALESCE(?, id_estado),
            fecha_entrega = COALESCE(?, fecha_entrega)
        WHERE id_pedido = ?
      `;
      db.query(qCab, [id_estado || null, fecha_entrega || null, id_pedido], (err) => {
        if (err) return res.status(500).json(err);
        done();
      });
    };

    // Ejecutar: primero cabecera, luego (si aplica) detalle
    updateCabecera(() => recalcPrecio(() => res.json({ ok: true })));
  };

  // Si cambia el cliente (opcional), crearlo/buscarlo y actualizar en pedidos
  if (nombre_cliente) {
    db.query('SELECT id_cliente FROM clientes WHERE nombre = ?', [nombre_cliente], (err, rs) => {
      if (err) return res.status(500).json(err);
      const setCliente = (id_cliente) => {
        db.query('UPDATE pedidos SET id_cliente = ? WHERE id_pedido = ?', [id_cliente, id_pedido], (err2) => {
          if (err2) return res.status(500).json(err2);
          continuar();
        });
      };
      if (rs.length) {
        setCliente(rs[0].id_cliente);
      } else {
        db.query('INSERT INTO clientes (nombre, telefono) VALUES (?, ?)', [nombre_cliente, telefono || null], (err3, ins) => {
          if (err3) return res.status(500).json(err3);
          setCliente(ins.insertId);
        });
      }
    });
  } else {
    continuar();
  }
});





// 🔹 Iniciar servidor
app.listen(5000, () => console.log('🚀 Servidor activo en http://localhost:5000'));
