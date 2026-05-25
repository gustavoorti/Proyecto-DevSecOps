const express = require('express')
const router = express.Router()

// Obtener todos los clientes
router.get('/', (req, res) => {
    req.getConnection((err, conn) => {
        if (err) {
            console.error('Error de conexión:', err);
            return res.status(500).json({ error: 'Error de conexión a la base de datos' });
        }
        conn.query('SELECT * FROM clientes', (err, rows) => {
            if (err) {
                console.error('Error en la consulta:', err);
                return res.status(500).json({ error: 'Error al obtener los clientes' });
            }
            res.json(rows)
        })
    })
})

// Obtener un cliente específico por ID
router.get('/:id', (req, res) => {
    req.getConnection((err, conn) => {
        if (err) {
            console.error('Error de conexión:', err);
            return res.status(500).json({ error: 'Error de conexión a la base de datos' });
        }
        
        conn.query('SELECT * FROM clientes WHERE id = ?', [req.params.id], (err, rows) => {
            if (err) {
                console.error('Error en la consulta:', err);
                return res.status(500).json({ error: 'Error al obtener el cliente' });
            }
            
            if (!rows || rows.length === 0) {
                console.log('No se encontró el cliente con ID:', req.params.id);
                return res.status(404).json({ error: 'Cliente no encontrado' });
            }
            
            console.log('Cliente encontrado:', rows[0]);
            res.json(rows[0]);
        });
    });
})

// Agregar un nuevo cliente
router.post('/', (req, res) => {
    req.getConnection((err, conn) => {
        if (err) {
            console.error('Error de conexión:', err);
            return res.status(500).json({ error: 'Error de conexión a la base de datos' });
        }
        conn.query('INSERT INTO clientes SET ?', [req.body], (err, result) => {
            if (err) {
                console.error('Error en la consulta:', err);
                return res.status(500).json({ error: 'Error al crear el cliente' });
            }
            res.status(201).json({ message: 'Cliente registrado', id: result.insertId });
        })
    })
})

// Eliminar un cliente
router.delete('/:id', async (req, res) => {
    const clienteId = req.params.id;
    console.log('Intentando eliminar cliente con ID:', clienteId);

    req.getConnection((err, conn) => {
        if (err) {
            console.error('Error de conexión:', err);
            return res.status(500).json({ error: 'Error de conexión a la base de datos' });
        }

        // Primero verificamos si hay ventas asociadas al cliente
        conn.query('SELECT id FROM ventas WHERE cliente_id = ?', [clienteId], (err, ventasRows) => {
            if (err) {
                console.error('Error al verificar ventas:', err);
                return res.status(500).json({ error: 'Error al verificar las ventas del cliente' });
            }

            if (ventasRows && ventasRows.length > 0) {
                console.log('Cliente tiene ventas asociadas, no se puede eliminar');
                return res.status(400).json({ 
                    error: 'No se puede eliminar el cliente porque tiene ventas asociadas' 
                });
            }

            // Si no hay ventas, verificamos si el cliente existe
            conn.query('SELECT id FROM clientes WHERE id = ?', [clienteId], (err, clienteRows) => {
                if (err) {
                    console.error('Error al verificar cliente:', err);
                    return res.status(500).json({ error: 'Error al verificar el cliente' });
                }

                if (!clienteRows || clienteRows.length === 0) {
                    console.log('Cliente no encontrado para eliminar, ID:', clienteId);
                    return res.status(404).json({ error: 'Cliente no encontrado' });
                }

                // Si el cliente existe y no tiene ventas, procedemos a eliminarlo
                conn.query('DELETE FROM clientes WHERE id = ?', [clienteId], (err, result) => {
                    if (err) {
                        console.error('Error al eliminar cliente:', err);
                        return res.status(500).json({ error: 'Error al eliminar el cliente' });
                    }

                    console.log('Cliente eliminado con éxito, ID:', clienteId);
                    res.json({ 
                        success: true,
                        message: 'Cliente eliminado con éxito',
                        clienteId: clienteId
                    });
                });
            });
        });
    });
});

// Actualizar un cliente
router.put('/:id', (req, res) => {
    req.getConnection((err, conn) => {
        if (err) {
            console.error('Error de conexión:', err);
            return res.status(500).json({ error: 'Error de conexión a la base de datos' });
        }
        conn.query('UPDATE clientes SET ? WHERE id = ?', [req.body, req.params.id], (err, result) => {
            if (err) {
                console.error('Error en la consulta:', err);
                return res.status(500).json({ error: 'Error al actualizar el cliente' });
            }
            if (result.affectedRows === 0) {
                return res.status(404).json({ error: 'Cliente no encontrado' });
            }
            res.json({ message: 'Cliente actualizado' });
        })
    })
})

module.exports = router
