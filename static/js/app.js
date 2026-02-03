// Desplazar a una sección
function scrollToSection(sectionId) {
    const element = document.getElementById(sectionId);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
    }
}

// Abrir documentación
function openGithub() {
    alert('Documentación disponible en: http://localhost:8080');
}

// Obtener todos los usuarios
async function getUsuarios() {
    const resultadoDiv = document.getElementById('resultadoGet');
    resultadoDiv.className = '';
    resultadoDiv.innerHTML = '<p>Cargando...</p>';

    try {
        const response = await fetch('http://localhost:8080/usuarios');
        
        if (!response.ok) {
            throw new Error(`Error: ${response.status}`);
        }

        const data = await response.json();
        
        if (!data || data.length === 0) {
            resultadoDiv.className = 'resultado success';
            resultadoDiv.innerHTML = '<code>No hay usuarios registrados</code>';
        } else {
            resultadoDiv.className = 'resultado success';
            resultadoDiv.innerHTML = `<code>${JSON.stringify(data, null, 2)}</code>`;
        }
    } catch (error) {
        resultadoDiv.className = 'resultado error';
        resultadoDiv.innerHTML = `<code>❌ Error: ${error.message}</code>`;
    }
}

// Crear nuevo usuario
async function crearUsuario() {
    const nombre = document.getElementById('nombre').value.trim();
    const email = document.getElementById('email').value.trim();
    const edad = parseInt(document.getElementById('edad').value);
    
    const resultadoDiv = document.getElementById('resultadoPost');
    resultadoDiv.className = '';

    // Validar datos
    if (!nombre || !email || !edad) {
        resultadoDiv.className = 'resultado error';
        resultadoDiv.innerHTML = '<code>❌ Por favor completa todos los campos</code>';
        return;
    }

    if (isNaN(edad) || edad < 0 || edad > 150) {
        resultadoDiv.className = 'resultado error';
        resultadoDiv.innerHTML = '<code>❌ La edad debe ser un número válido entre 0 y 150</code>';
        return;
    }

    resultadoDiv.innerHTML = '<p>Creando usuario...</p>';

    try {
        const response = await fetch('http://localhost:8080/usuarios', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nombre: nombre,
                email: email,
                edad: edad
            })
        });

        if (!response.ok) {
            throw new Error(`Error: ${response.status}`);
        }

        const data = await response.json();
        
        resultadoDiv.className = 'resultado success';
        resultadoDiv.innerHTML = `<code>✅ Usuario creado exitosamente:\n${JSON.stringify(data, null, 2)}</code>`;
        
        // Limpiar formulario
        document.getElementById('nombre').value = '';
        document.getElementById('email').value = '';
        document.getElementById('edad').value = '';
        
    } catch (error) {
        resultadoDiv.className = 'resultado error';
        resultadoDiv.innerHTML = `<code>❌ Error al crear usuario: ${error.message}</code>`;
    }
}

// Agregar evento Enter en los inputs
document.addEventListener('DOMContentLoaded', function() {
    const inputs = document.querySelectorAll('#nombre, #email, #edad');
    inputs.forEach(input => {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                crearUsuario();
            }
        });
    });
});
