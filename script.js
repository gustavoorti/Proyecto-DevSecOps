// URL base de la API
const API_URL = 'http://localhost:9000/api';

// Variable global para almacenar el ID del item en edición
let itemEnEdicion = null;

// Funciones de utilidad
function mostrarSeccion(seccion) {
    document.querySelectorAll('.seccion').forEach(s => s.style.display = 'none');
    document.getElementById(seccion).style.display = 'block';
    cargarDatos(seccion);
}

function mostrarFormulario(tipo) {
    document.getElementById(`formulario${tipo.charAt(0).toUpperCase() + tipo.slice(1)}`).style.display = 'block';
}

function cerrarFormulario(tipo) {
    const formulario = document.getElementById(`formulario${tipo.charAt(0).toUpperCase() + tipo.slice(1)}`);
    formulario.style.display = 'none';
    const form = document.getElementById(`form${tipo.charAt(0).toUpperCase() + tipo.slice(1)}`);
    if (form) {
        form.reset();
    }
    itemEnEdicion = null;
}

// Funciones para cargar datos
async function cargarDatos(tipo) {
    try {
        const response = await fetch(`${API_URL}/${tipo}`);
        const datos = await response.json();
        actualizarTabla(tipo, datos);
        if (tipo === 'productos') {
            cargarProveedoresEnSelect();
        }
        if (tipo === 'ventas') {
            cargarClientesEnSelect();
        }
    } catch (error) {
        console.error('Error al cargar datos:', error);
        alert('Error al cargar los datos');
    }
}

async function cargarProveedoresEnSelect() {
    try {
        const response = await fetch(`${API_URL}/proveedores`);
        const proveedores = await response.json();
        const select = document.querySelector('select[name="proveedor_id"]');
        select.innerHTML = '<option value="">Seleccione un proveedor</option>';
        proveedores.forEach(proveedor => {
            select.innerHTML += `<option value="${proveedor.id}">${proveedor.nombre}</option>`;
        });
    } catch (error) {
        console.error('Error al cargar proveedores:', error);
    }
}

async function cargarClientesEnSelect() {
    try {
        const response = await fetch(`${API_URL}/clientes`);
        const clientes = await response.json();
        const select = document.querySelector('select[name="cliente_id"]');
        select.innerHTML = '<option value="">Seleccione un cliente</option>';
        clientes.forEach(cliente => {
            select.innerHTML += `<option value="${cliente.id}">${cliente.nombre}</option>`;
        });
    } catch (error) {
        console.error('Error al cargar clientes:', error);
    }
}

// Funciones para actualizar las tablas
function actualizarTabla(tipo, datos) {
    const tabla = document.getElementById(`tabla${tipo.charAt(0).toUpperCase() + tipo.slice(1)}`);
    tabla.innerHTML = '';
    
    datos.forEach(item => {
        const tr = document.createElement('tr');
        switch(tipo) {
            case 'clientes':
            case 'proveedores':
                tr.innerHTML = `
                    <td>${item.id}</td>
                    <td>${item.nombre}</td>
                    <td>${item.email || ''}</td>
                    <td>${item.telefono || ''}</td>
                    <td>${item.direccion || ''}</td>
                    <td class="acciones">
                        <button class="editar" onclick="editarItem('${tipo}', ${item.id})">Editar</button>
                        <button class="eliminar" onclick="eliminarItem('${tipo}', ${item.id})">Eliminar</button>
                    </td>
                `;
                break;
            case 'productos':
                tr.innerHTML = `
                    <td>${item.id}</td>
                    <td>${item.nombre}</td>
                    <td>${item.descripcion || ''}</td>
                    <td>$${item.precio}</td>
                    <td>${item.stock}</td>
                    <td>${item.proveedor_nombre || ''}</td>
                    <td class="acciones">
                        <button class="editar" onclick="editarItem('${tipo}', ${item.id})">Editar</button>
                        <button class="eliminar" onclick="eliminarItem('${tipo}', ${item.id})">Eliminar</button>
                    </td>
                `;
                break;
            case 'ventas':
                tr.innerHTML = `
                    <td>${item.id}</td>
                    <td>${item.cliente_nombre || ''}</td>
                    <td>${new Date(item.fecha_venta).toLocaleString()}</td>
                    <td>$${item.total}</td>
                    <td class="acciones">
                        <button class="eliminar" onclick="eliminarItem('${tipo}', ${item.id})">Eliminar</button>
                    </td>
                `;
                break;
        }
        tabla.appendChild(tr);
    });
}

// Funciones para guardar datos
async function guardarCliente(event) {
    event.preventDefault();
    console.log('Iniciando guardado de cliente');
    console.log('ID en edición:', itemEnEdicion);
    
    const formData = new FormData(event.target);
    const cliente = {
        nombre: formData.get('nombre'),
        email: formData.get('email'),
        telefono: formData.get('telefono'),
        direccion: formData.get('direccion')
    };
    console.log('Datos del cliente a guardar:', cliente);
    
    try {
        const url = itemEnEdicion ? 
            `${API_URL}/clientes/${itemEnEdicion}` : 
            `${API_URL}/clientes`;
        const method = itemEnEdicion ? 'PUT' : 'POST';
        
        console.log('URL:', url);
        console.log('Método:', method);
        
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(cliente)
        });
        
        console.log('Response status:', response.status);
        
        if (response.ok) {
            cerrarFormulario('cliente');
            cargarDatos('clientes');
            event.target.reset();
            itemEnEdicion = null;
            console.log('Cliente guardado exitosamente');
        } else {
            const errorText = await response.text();
            console.error('Error response:', errorText);
            throw new Error(itemEnEdicion ? 'Error al actualizar el cliente' : 'Error al guardar el cliente');
        }
    } catch (error) {
        console.error('Error detallado:', error);
        alert(error.message);
    }
}

async function guardarProveedor(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const proveedor = {
        nombre: formData.get('nombre'),
        email: formData.get('email'),
        telefono: formData.get('telefono'),
        direccion: formData.get('direccion')
    };
    
    try {
        const response = await fetch(`${API_URL}/proveedores`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(proveedor)
        });
        
        if (response.ok) {
            cerrarFormulario('proveedor');
            cargarDatos('proveedores');
            event.target.reset();
        } else {
            throw new Error('Error al guardar el proveedor');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al guardar el proveedor');
    }
}

async function guardarProducto(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const producto = {
        nombre: formData.get('nombre'),
        descripcion: formData.get('descripcion'),
        precio: parseFloat(formData.get('precio')),
        stock: parseInt(formData.get('stock')),
        proveedor_id: parseInt(formData.get('proveedor_id'))
    };
    
    try {
        const response = await fetch(`${API_URL}/productos`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(producto)
        });
        
        if (response.ok) {
            cerrarFormulario('producto');
            cargarDatos('productos');
            event.target.reset();
        } else {
            throw new Error('Error al guardar el producto');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al guardar el producto');
    }
}

async function guardarVenta(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const venta = {
        cliente_id: parseInt(formData.get('cliente_id')),
        total: parseFloat(formData.get('total'))
    };
    
    try {
        const response = await fetch(`${API_URL}/ventas`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(venta)
        });
        
        if (response.ok) {
            cerrarFormulario('venta');
            cargarDatos('ventas');
            event.target.reset();
        } else {
            throw new Error('Error al guardar la venta');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al guardar la venta');
    }
}

// Funciones para editar y eliminar
async function editarItem(tipo, id) {
    try {
        console.log('Iniciando edición:', tipo, id);
        const response = await fetch(`${API_URL}/${tipo}/${id}`);
        console.log('Response status:', response.status);
        const item = await response.json();
        console.log('Datos recibidos:', item);
        
        // Convertir el tipo plural a singular (clientes -> cliente)
        const tipoSingular = tipo.slice(0, -1);
        const form = document.getElementById(`form${tipoSingular.charAt(0).toUpperCase() + tipoSingular.slice(1)}`);
        console.log('Formulario encontrado:', form !== null);
        
        if (!form) {
            throw new Error(`No se encontró el formulario para ${tipo}`);
        }
        
        if (!item) {
            throw new Error('No se recibieron datos del servidor');
        }
        
        for (const key in item) {
            const input = form.elements[key];
            console.log('Campo:', key, 'Input encontrado:', input !== null);
            if (input) {
                input.value = item[key];
                console.log('Valor asignado:', key, input.value);
            }
        }
        
        itemEnEdicion = id;
        console.log('ID en edición establecido:', itemEnEdicion);
        mostrarFormulario(tipoSingular);
    } catch (error) {
        console.error('Error detallado:', error);
        alert(`Error al cargar ${tipo} para editar`);
    }
}

async function eliminarItem(tipo, id) {
    try {
        console.log('Iniciando eliminación:', tipo, id);
        
        if (confirm(`¿Está seguro de que desea eliminar este ${tipo.slice(0, -1)}?`)) {
            console.log('Usuario confirmó la eliminación');
            
            const response = await fetch(`${API_URL}/${tipo}/${id}`, {
                method: 'DELETE'
            });
            
            console.log('Response status:', response.status);
            
            if (response.ok) {
                console.log('Eliminación exitosa');
                await cargarDatos(tipo);
            } else {
                const errorText = await response.text();
                console.error('Error response:', errorText);
                throw new Error(`Error al eliminar ${tipo.slice(0, -1)}`);
            }
        } else {
            console.log('Usuario canceló la eliminación');
        }
    } catch (error) {
        console.error('Error detallado:', error);
        alert(error.message);
    }
}

// Cargar la sección de clientes por defecto al iniciar
document.addEventListener('DOMContentLoaded', () => {
    mostrarSeccion('clientes');
}); 