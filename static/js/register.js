// register.js - Lógica de registro

document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const nombre = document.getElementById('nombre').value.trim();
    const email = document.getElementById('email').value.trim();
    const edad = parseInt(document.getElementById('edad').value);
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    const mensajeDiv = document.getElementById('mensaje');
    mensajeDiv.className = '';
    mensajeDiv.innerHTML = '';

    // Validaciones
    if (!nombre || !email || !edad || !password || !confirmPassword) {
        mostrarMensaje(mensajeDiv, 'error', 'Por favor completa todos los campos');
        return;
    }

    if (isNaN(edad) || edad < 1 || edad > 150) {
        mostrarMensaje(mensajeDiv, 'error', 'La edad debe ser un número entre 1 y 150');
        return;
    }

    if (password.length < 6) {
        mostrarMensaje(mensajeDiv, 'error', 'La contraseña debe tener mínimo 6 caracteres');
        return;
    }

    if (password !== confirmPassword) {
        mostrarMensaje(mensajeDiv, 'error', 'Las contraseñas no coinciden');
        return;
    }

    try {
        const response = await fetch('http://localhost:8080/api/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nombre: nombre,
                email: email,
                edad: edad,
                password: password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Error en el registro');
        }

        mostrarMensaje(mensajeDiv, 'success', '✅ Registro exitoso! Redirigiendo al login...');
        
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);

    } catch (error) {
        mostrarMensaje(mensajeDiv, 'error', `❌ Error: ${error.message}`);
    }
});

function mostrarMensaje(elemento, tipo, texto) {
    elemento.className = `mensaje ${tipo}`;
    elemento.textContent = texto;
}
