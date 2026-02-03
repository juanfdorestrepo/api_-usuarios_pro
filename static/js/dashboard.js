// dashboard.js - Lógica completa del dashboard

let todosLosUsuarios = [];
let usuariosFiltrados = [];
let usuariosPaginados = [];
let paginaActual = 1;
let itemsPerPage = 10;
let ordenActual = { campo: 'id', direccion: 'asc' };
let chartEdades = null;
let chartDistribucion = null;
let autoActualizacionInterval = null;

// Verificar autenticación al cargar
document.addEventListener('DOMContentLoaded', () => {
    verificarAutenticacion();
    cargarDatos();
    
    // Auto-actualización cada 30 segundos
    autoActualizacionInterval = setInterval(() => {
        cargarUsuarios();
        cargarEstadisticas();
        actualizarGraficos();
    }, 30000);
    
    // Limpiar intervalo al cerrar
    window.addEventListener('beforeunload', () => {
        if (autoActualizacionInterval) clearInterval(autoActualizacionInterval);
    });
});

function verificarAutenticacion() {
    const usuario = localStorage.getItem('usuario');
    if (!usuario) {
        window.location.href = 'login.html';
        return;
    }

    const usuarioData = JSON.parse(usuario);
    document.getElementById('usuario').textContent = `👤 ${usuarioData.nombre}`;
    document.getElementById('welcomeText').textContent = `Hola ${usuarioData.nombre}, bienvenido a tu panel de control profesional. Desde aquí puedes gestionar y analizar todos los usuarios.`;
}

function cargarDatos() {
    cargarUsuarios();
    cargarEstadisticas();
    setupFormulario();
}

// Cargar lista de usuarios
async function cargarUsuarios() {
    try {
        const response = await fetch('http://localhost:8080/usuarios');
        if (!response.ok) throw new Error('Error al obtener usuarios');

        const usuarios = await response.json();
        todosLosUsuarios = usuarios || [];
        usuariosFiltrados = [...todosLosUsuarios];

        // Actualizar selector de dominios
        actualizarDominios();

        // Actualizar última actualización
        const ahora = new Date().toLocaleTimeString();
        document.getElementById('ultimaActualizacion').textContent = `🕐 ${ahora}`;

        // Aplicar filtros y mostrar
        filtrarUsuarios();
        mostrarToast(`✅ Datos actualizados`, 'success');

    } catch (error) {
        mostrarToast(`❌ Error: ${error.message}`, 'error');
        document.getElementById('usuariosList').innerHTML = `<tr><td colspan="4" style="text-align: center; padding: 2rem;">Error al cargar datos</td></tr>`;
    }
}

// Mostrar usuarios paginados
function mostrarUsuarios(usuarios) {
    if (usuarios.length === 0) {
        document.getElementById('usuariosList').innerHTML = `<tr><td colspan="4" style="text-align: center; padding: 2rem;">📭 No hay usuarios</td></tr>`;
        document.getElementById('usuariosCount').textContent = '0 usuarios';
        generarPaginacion([]);
        return;
    }

    // Aplicar ordenamiento
    const usuariosOrdenados = [...usuarios].sort((a, b) => {
        const valorA = a[ordenActual.campo];
        const valorB = b[ordenActual.campo];
        
        if (typeof valorA === 'string') {
            return ordenActual.direccion === 'asc' 
                ? valorA.localeCompare(valorB) 
                : valorB.localeCompare(valorA);
        }
        return ordenActual.direccion === 'asc' ? valorA - valorB : valorB - valorA;
    });

    // Paginación
    const inicio = (paginaActual - 1) * itemsPerPage;
    const fin = inicio + itemsPerPage;
    usuariosPaginados = usuariosOrdenados.slice(inicio, fin);

    // Mostrar tabla
    const tabla = document.getElementById('usuariosList');
    tabla.innerHTML = usuariosPaginados.map(usuario => `
        <tr>
            <td><strong>${usuario.id}</strong></td>
            <td>👤 ${usuario.nombre}</td>
            <td>📧 ${usuario.email}</td>
            <td>🎂 ${usuario.edad} años</td>
        </tr>
    `).join('');

    document.getElementById('usuariosCount').textContent = `${usuarios.length} usuario${usuarios.length !== 1 ? 's' : ''}`;
    generarPaginacion(usuariosOrdenados);
}

// Generar botones de paginación
function generarPaginacion(usuarios) {
    const totalPages = Math.ceil(usuarios.length / itemsPerPage);
    const paginacion = document.getElementById('pagination');
    
    if (totalPages <= 1) {
        paginacion.innerHTML = '';
        return;
    }

    let html = '';
    for (let i = 1; i <= totalPages; i++) {
        html += `
            <button class="${i === paginaActual ? 'active' : ''}" onclick="irAPagina(${i})">
                ${i}
            </button>
        `;
    }
    paginacion.innerHTML = html;
}

function irAPagina(page) {
    paginaActual = page;
    mostrarUsuarios(usuariosFiltrados);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function cambiarPaginacion() {
    itemsPerPage = parseInt(document.getElementById('itemsPerPage').value);
    paginaActual = 1;
    mostrarUsuarios(usuariosFiltrados);
}

// Ordenar por columna
function ordenar(campo) {
    if (ordenActual.campo === campo) {
        ordenActual.direccion = ordenActual.direccion === 'asc' ? 'desc' : 'asc';
    } else {
        ordenActual.campo = campo;
        ordenActual.direccion = 'asc';
    }
    paginaActual = 1;
    mostrarUsuarios(usuariosFiltrados);
}

// Cargar estadísticas
async function cargarEstadisticas() {
    try {
        const usuarios = todosLosUsuarios;

        if (usuarios.length === 0) {
            document.getElementById('totalUsuarios').textContent = '0';
            document.getElementById('edadPromedio').textContent = '0';
            document.getElementById('edadMayor').textContent = '0';
            return;
        }

        // Total
        document.getElementById('totalUsuarios').textContent = usuarios.length;

        // Edad promedio
        const edadTotal = usuarios.reduce((sum, u) => sum + u.edad, 0);
        const promedio = Math.round(edadTotal / usuarios.length);
        document.getElementById('edadPromedio').textContent = promedio;

        // Mayor edad
        const edadMaxima = Math.max(...usuarios.map(u => u.edad));
        document.getElementById('edadMayor').textContent = edadMaxima;

        // Usuarios registrados
        document.getElementById('totalAuth').textContent = usuarios.length;

        // Actualizar reportes
        actualizarReportes(usuarios);

    } catch (error) {
        console.error('Error al cargar estadísticas:', error);
    }
}

// Actualizar gráficos
function actualizarGraficos() {
    if (todosLosUsuarios.length === 0) return;

    // Gráfico de edades
    const edades = todosLosUsuarios.map(u => u.edad).sort((a, b) => a - b);
    const ctx1 = document.getElementById('edadChart').getContext('2d');
    
    if (chartEdades) chartEdades.destroy();
    chartEdades = new Chart(ctx1, {
        type: 'line',
        data: {
            labels: edades.map((_, i) => i + 1),
            datasets: [{
                label: 'Distribución de Edades',
                data: edades,
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { display: true }
            }
        }
    });

    // Gráfico de distribución
    const rangos = {
        '0-20': todosLosUsuarios.filter(u => u.edad <= 20).length,
        '21-30': todosLosUsuarios.filter(u => u.edad > 20 && u.edad <= 30).length,
        '31-40': todosLosUsuarios.filter(u => u.edad > 30 && u.edad <= 40).length,
        '41-50': todosLosUsuarios.filter(u => u.edad > 40 && u.edad <= 50).length,
        '50+': todosLosUsuarios.filter(u => u.edad > 50).length
    };

    const ctx2 = document.getElementById('distribucionChart').getContext('2d');
    if (chartDistribucion) chartDistribucion.destroy();
    chartDistribucion = new Chart(ctx2, {
        type: 'doughnut',
        data: {
            labels: Object.keys(rangos),
            datasets: [{
                data: Object.values(rangos),
                backgroundColor: [
                    '#6366f1',
                    '#8b5cf6',
                    '#10b981',
                    '#f59e0b',
                    '#ef4444'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });
}

// Actualizar reportes
function actualizarReportes(usuarios) {
    // Reporte por edad
    const reportePorEdad = document.getElementById('reportePorEdad');
    const mayores = usuarios.filter(u => u.edad > 30).length;
    const menores = usuarios.filter(u => u.edad <= 30).length;

    reportePorEdad.innerHTML = `
        <p>Mayores de 30: <strong>${mayores}</strong> (${Math.round(mayores/usuarios.length*100)}%)</p>
        <p>30 o menos: <strong>${menores}</strong> (${Math.round(menores/usuarios.length*100)}%)</p>
    `;

    // Estadísticas
    const edades = usuarios.map(u => u.edad);
    const reporteEst = document.getElementById('reporteEstadisticas');
    reporteEst.innerHTML = `
        <p>Promedio: <strong>${Math.round(edades.reduce((a, b) => a + b) / edades.length)}</strong></p>
        <p>Mínimo: <strong>${Math.min(...edades)}</strong></p>
        <p>Máximo: <strong>${Math.max(...edades)}</strong></p>
    `;
}

// Filtros avanzados
function filtrarUsuarios() {
    const busqueda = document.getElementById('busqueda').value.toLowerCase();
    const edadMin = parseInt(document.getElementById('edadMin').value) || 0;
    const edadMax = parseInt(document.getElementById('edadMax').value) || 150;
    const dominio = document.getElementById('dominioEmail').value;

    usuariosFiltrados = todosLosUsuarios.filter(usuario => {
        const coincideBusqueda = usuario.nombre.toLowerCase().includes(busqueda) ||
                                usuario.email.toLowerCase().includes(busqueda);
        const coincideEdad = usuario.edad >= edadMin && usuario.edad <= edadMax;
        const coincideDominio = !dominio || usuario.email.endsWith(`@${dominio}`);

        return coincideBusqueda && coincideEdad && coincideDominio;
    });

    paginaActual = 1;
    mostrarUsuarios(usuariosFiltrados);
}

// Actualizar dominios en el select
function actualizarDominios() {
    const dominios = new Set();
    todosLosUsuarios.forEach(u => {
        const partes = u.email.split('@');
        if (partes.length === 2) {
            dominios.add(partes[1]);
        }
    });

    const select = document.getElementById('dominioEmail');
    const dominiosArray = Array.from(dominios).sort();
    let html = '<option value="">Todos</option>';
    dominiosArray.forEach(d => {
        html += `<option value="${d}">${d}</option>`;
    });
    select.innerHTML = html;
}

// Validaciones en tiempo real
function validarNombre() {
    const nombre = document.getElementById('nombre').value;
    const error = document.getElementById('nombreError');
    
    if (/\d/.test(nombre)) {
        error.textContent = '❌ El nombre no puede contener números';
    } else if (nombre.length < 3) {
        error.textContent = '❌ El nombre debe tener al menos 3 caracteres';
    } else {
        error.textContent = '';
    }
}

function validarEmail() {
    const email = document.getElementById('email').value;
    const error = document.getElementById('emailError');
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!regex.test(email)) {
        error.textContent = '❌ Email inválido';
    } else {
        error.textContent = '';
    }
}

function validarEdad() {
    const edad = parseInt(document.getElementById('edad').value);
    const error = document.getElementById('edadError');
    
    if (edad < 1 || edad > 120) {
        error.textContent = '❌ Edad debe estar entre 1 y 120';
    } else {
        error.textContent = '';
    }
}

// Setup del formulario
function setupFormulario() {
    const form = document.getElementById('createUserForm');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            await crearUsuario();
        });
    }
}

// Crear usuario
async function crearUsuario() {
    const nombre = document.getElementById('nombre').value.trim();
    const email = document.getElementById('email').value.trim();
    const edad = parseInt(document.getElementById('edad').value);

    if (!nombre || !email || !edad) {
        mostrarToast('Por favor completa todos los campos', 'warning');
        return;
    }

    try {
        const response = await fetch('http://localhost:8080/usuarios', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombre, email, edad })
        });

        if (!response.ok) throw new Error('Error al crear usuario');

        mostrarToast(`✅ ¡Usuario ${nombre} creado!`, 'success');
        document.getElementById('createUserForm').reset();
        
        setTimeout(() => {
            cargarUsuarios();
            cargarEstadisticas();
            actualizarGraficos();
        }, 1000);

    } catch (error) {
        mostrarToast(`❌ Error: ${error.message}`, 'error');
    }
}

// Exportar a CSV
function exportarCSV() {
    if (usuariosFiltrados.length === 0) {
        mostrarToast('No hay datos para exportar', 'warning');
        return;
    }

    let csv = 'ID,Nombre,Email,Edad\n';
    usuariosFiltrados.forEach(u => {
        csv += `${u.id},"${u.nombre}","${u.email}",${u.edad}\n`;
    });

    descargarArchivo(csv, 'usuarios.csv', 'text/csv');
    mostrarToast('✅ CSV descargado', 'success');
}

// Exportar a JSON
function exportarJSON() {
    if (usuariosFiltrados.length === 0) {
        mostrarToast('No hay datos para exportar', 'warning');
        return;
    }

    const json = JSON.stringify(usuariosFiltrados, null, 2);
    descargarArchivo(json, 'usuarios.json', 'application/json');
    mostrarToast('✅ JSON descargado', 'success');
}

// Descargar archivo
function descargarArchivo(contenido, nombre, tipo) {
    const elemento = document.createElement('a');
    elemento.setAttribute('href', `data:${tipo};charset=utf-8,${encodeURIComponent(contenido)}`);
    elemento.setAttribute('download', nombre);
    elemento.style.display = 'none';
    document.body.appendChild(elemento);
    elemento.click();
    document.body.removeChild(elemento);
}

// Imprimir datos
function imprimirDatos() {
    if (usuariosFiltrados.length === 0) {
        mostrarToast('No hay datos para imprimir', 'warning');
        return;
    }

    let contenido = '<h2>Lista de Usuarios</h2>';
    contenido += '<table border="1" cellpadding="10" cellspacing="0">';
    contenido += '<tr><th>ID</th><th>Nombre</th><th>Email</th><th>Edad</th></tr>';
    
    usuariosFiltrados.forEach(u => {
        contenido += `<tr><td>${u.id}</td><td>${u.nombre}</td><td>${u.email}</td><td>${u.edad}</td></tr>`;
    });
    
    contenido += '</table>';

    const ventana = window.open('', '', 'width=900,height=600');
    ventana.document.write(contenido);
    ventana.print();
}

// Sistema de notificaciones Toast
function mostrarToast(mensaje, tipo = 'info') {
    const container = document.getElementById('notificaciones');
    const toast = document.createElement('div');
    toast.className = `toast ${tipo}`;
    toast.textContent = mensaje;

    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// Cerrar sesión
function logout() {
    if (confirm('¿Cerrar sesión?')) {
        if (autoActualizacionInterval) clearInterval(autoActualizacionInterval);
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        window.location.href = 'login.html';
    }
}
