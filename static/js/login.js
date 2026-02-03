// login.js - Lógica de login

document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    const mensajeDiv = document.getElementById('mensaje');
    mensajeDiv.className = '';
    mensajeDiv.innerHTML = '';

    // Validaciones
    if (!email || !password) {
        mostrarMensaje(mensajeDiv, 'error', 'Por favor completa todos los campos');
        return;
    }

    try {
        const response = await fetch('http://localhost:8080/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Error en el login');
        }

        // Guardar token y datos del usuario en localStorage
        localStorage.setItem('token', data.token);
        localStorage.setItem('usuario', JSON.stringify(data.usuario));

        mostrarMensaje(mensajeDiv, 'success', '✅ Login exitoso! Redirigiendo al dashboard...');
        
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);

    } catch (error) {
        mostrarMensaje(mensajeDiv, 'error', `❌ Error: ${error.message}`);
    }
});

function mostrarMensaje(elemento, tipo, texto) {
    elemento.className = `mensaje ${tipo}`;
    elemento.textContent = texto;
}
