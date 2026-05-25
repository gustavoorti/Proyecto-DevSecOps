const express = require('express') // requerimos de express
const mysql = require('mysql2') // Requerimos del cliente de la base de datos
const myconn = require('express-myconnection') // modulo que gestiona la conexion a la base de datos
const cors = require('cors')

const clientesRoutes = require('./routes/clientes')
const proveedoresRoutes = require('./routes/proveedores')
const productosRoutes = require('./routes/productos')
const ventasRoutes = require('./routes/ventas')

// configuramos el servidor
const app = express();
app.set('port', process.env.PORT || 9000);
const dbOptions = {
    host: 'localhost',
    port: '3306',
    user: 'root',
    password: '90332980',
    database: 'sistema_gestion'
}

// -------------------middlware-------------------
app.use(cors({
    origin: 'http://127.0.0.1:5500',  // Permite el origen de tu frontend
    methods: ['GET', 'POST', 'PUT', 'DELETE'],  // Métodos permitidos
    credentials: true  // Permite credenciales
}));
app.use(express.json())
app.use(myconn(mysql, dbOptions, 'single'))

// Manejo de errores global
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Error interno del servidor' });
});

// -------------------Rutas-------------------
app.get('/', (req, res) =>{
    res.send('Bienvenido a mi api')
})

//realizamos un link para las rutas
app.use('/api/clientes', clientesRoutes)
app.use('/api/proveedores', proveedoresRoutes)
app.use('/api/productos', productosRoutes)
app.use('/api/ventas', ventasRoutes)

// -------------------servidor corriendo-------------------
app.listen(app.get('port'), () =>{
    console.log('Servidor iniciado en el puerto', app.get('port'))
})