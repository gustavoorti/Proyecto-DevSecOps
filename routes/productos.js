const express = require('express')
const router = express.Router()

// Obtener todos los productos
router.get('/', (req, res) => {
    req.getConnection((err, conn) => {
        if (err) return res.send(err)
        conn.query('SELECT * FROM productos', (err, rows) => {
            if (err) return res.send(err)
            res.json(rows)
        })
    })
})

// Agregar un nuevo producto
router.post('/', (req, res) => {
    req.getConnection((err, conn) => {
        if (err) return res.send(err)
        conn.query('INSERT INTO productos SET ?', [req.body], (err) => {
            if (err) return res.send(err)
            res.send('Producto registrado')
        })
    })
})

// Eliminar un producto
router.delete('/:id', (req, res) => {
    req.getConnection((err, conn) => {
        if (err) return res.send(err)
        conn.query('DELETE FROM productos WHERE id = ?', [req.params.id], (err) => {
            if (err) return res.send(err)
            res.send('Producto eliminado')
        })
    })
})

// Actualizar un producto
router.put('/:id', (req, res) => {
    req.getConnection((err, conn) => {
        if (err) return res.send(err)
        conn.query('UPDATE productos SET ? WHERE id = ?', [req.body, req.params.id], (err) => {
            if (err) return res.send(err)
            res.send('Producto actualizado')
        })
    })
})

module.exports = router
