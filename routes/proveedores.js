const express = require('express')
const router = express.Router()

// Obtener todos los proveedores
router.get('/', (req, res) => {
    req.getConnection((err, conn) => {
        if (err) return res.send(err)
        conn.query('SELECT * FROM proveedores', (err, rows) => {
            if (err) return res.send(err)
            res.json(rows)
        })
    })
})

// Agregar un nuevo proveedor
router.post('/', (req, res) => {
    req.getConnection((err, conn) => {
        if (err) return res.send(err)
        conn.query('INSERT INTO proveedores SET ?', [req.body], (err) => {
            if (err) return res.send(err)
            res.send('Proveedor registrado')
        })
    })
})

// Eliminar un proveedor
router.delete('/:id', (req, res) => {
    req.getConnection((err, conn) => {
        if (err) return res.send(err)
        conn.query('DELETE FROM proveedores WHERE id = ?', [req.params.id], (err) => {
            if (err) return res.send(err)
            res.send('Proveedor eliminado')
        })
    })
})

// Actualizar un proveedor
router.put('/:id', (req, res) => {
    req.getConnection((err, conn) => {
        if (err) return res.send(err)
        conn.query('UPDATE proveedores SET ? WHERE id = ?', [req.body, req.params.id], (err) => {
            if (err) return res.send(err)
            res.send('Proveedor actualizado')
        })
    })
})

module.exports = router
