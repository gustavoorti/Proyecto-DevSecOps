const express = require('express')
const router = express.Router()

// Obtener todas las ventas
router.get('/', (req, res) => {
    req.getConnection((err, conn) => {
        if (err) return res.send(err)
        conn.query('SELECT * FROM ventas', (err, rows) => {
            if (err) return res.send(err)
            res.json(rows)
        })
    })
})

// Registrar una nueva venta
router.post('/', (req, res) => {
    req.getConnection((err, conn) => {
        if (err) return res.send(err)
        conn.query('INSERT INTO ventas SET ?', [req.body], (err) => {
            if (err) return res.send(err)
            res.send('Venta registrada')
        })
    })
})

// Eliminar una venta
router.delete('/:id', (req, res) => {
    req.getConnection((err, conn) => {
        if (err) return res.send(err)
        conn.query('DELETE FROM ventas WHERE id = ?', [req.params.id], (err) => {
            if (err) return res.send(err)
            res.send('Venta eliminada')
        })
    })
})

// Actualizar una venta
router.put('/:id', (req, res) => {
    req.getConnection((err, conn) => {
        if (err) return res.send(err)
        conn.query('UPDATE ventas SET ? WHERE id = ?', [req.body, req.params.id], (err) => {
            if (err) return res.send(err)
            res.send('Venta actualizada')
        })
    })
})

module.exports = router
