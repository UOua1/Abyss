// --- VARIABLES GLOBALES DE CONTROL ---
const loginBox = document.getElementById("loginBox");
const registroBox = document.getElementById("registroBox");
const perfilBox = document.getElementById("perfilBox");
const usuarioBoton = document.getElementById("usuarioBoton");

// Imagen por defecto (Usa un avatar aleatorio bonito si el usuario no sube foto)
const FOTO_POR_DEFECTO = "https://api.dicebear.com/7.x/bottts/svg?seed=scan";

// --- COMPROBACIÓN INICIAL DE SESIÓN ---
// Al cargar cualquier página, verifica si el usuario ya inició sesión previamente
document.addEventListener("DOMContentLoaded", () => {
    actualizarInterfazUsuario();
});

function actualizarInterfazUsuario() {
    const usuarioActivo = JSON.parse(localStorage.getItem("usuarioLogueado"));
    
    if (usuarioActivo) {
        // Si hay sesión activa, el botón del header muestra su nombre y foto pequeña
        usuarioBoton.innerHTML = `
            <img src="${usuarioActivo.foto || FOTO_POR_DEFECTO}" style="width:24px; height:24px; border-radius:50%; object-fit:cover;">
            ${usuarioActivo.nombre}
        `;
    } else {
        // Si no, muestra el botón clásico de iniciar sesión
        usuarioBoton.innerHTML = "Iniciar sesión";
    }
}

// Controla qué modal abrir cuando se pulsa el botón de la barra superior
function controladorPerfilBtn() {
    const usuarioActivo = JSON.parse(localStorage.getItem("usuarioLogueado"));
    if (usuarioActivo) {
        // Si está logueado, abrimos el panel de su perfil
        document.getElementById("perfilNombreUsuario").innerText = usuarioActivo.nombre;
        document.getElementById("fotoPreview").src = usuarioActivo.foto || FOTO_POR_DEFECTO;
        perfilBox.style.display = "block";
    } else {
        // Si no, lo mandamos a iniciar sesión
        loginBox.style.display = "block";
    }
}

// --- FUNCIONES DE APERTURA Y CIERRE DE MODALES ---
function abrirRegistro() {
    loginBox.style.display = "none";
    registroBox.style.display = "block";
}
function cerrarLogin() { loginBox.style.display = "none"; }
function cerrarRegistro() { registroBox.style.display = "none"; }
function cerrarPerfil() { perfilBox.style.display = "none"; }

// Previsualizar la foto en el formulario de registro antes de guardarla
function previsualizarFotoRegistro() {
    const archivo = document.getElementById("fotoInput").files[0];
    const preview = document.getElementById("registroFotoPreview");
    
    if (archivo) {
        const lector = new FileReader();
        lector.onload = function(e) {
            preview.src = e.target.result;
        };
        lector.readAsDataURL(archivo);
    }
}

// --- LÓGICA DE REGISTRO DE CUENTA ---
function crearCuenta() {
    const usuario = document.getElementById("nuevoUsuario").value.trim();
    const contrasena = document.getElementById("nuevaContraseña").value.trim();
    const fotoArchivo = document.getElementById("fotoInput").files[0];

    if (!usuario || !contrasena) {
        alert("Por favor, rellena los campos de usuario y contraseña.");
        return;
    }

    // Obtener la base de datos simulada de usuarios ya registrados
    let usuariosRegistrados = JSON.parse(localStorage.getItem("db_usuarios")) || [];

    // Validar si el nombre de usuario ya está tomado
    const existe = usuariosRegistrados.some(u => u.nombre.toLowerCase() === usuario.toLowerCase());
    if (existe) {
        alert("Este nombre de usuario ya está en uso. Elige otro.");
        return;
    }

    // Función interna para empaquetar y guardar los datos finales
    function guardarUsuario(fotoBase64) {
        usuariosRegistrados.push({
            nombre: usuario,
            password: contrasena, // Nota: En producción real esto requeriría encriptación (hash)
            foto: fotoBase64
        });

        try {
            localStorage.setItem("db_usuarios", JSON.stringify(usuariosRegistrados));
            alert("¡Cuenta creada con éxito! Ya puedes iniciar sesión.");
            
            // Limpiar campos y cambiar de modal
            document.getElementById("nuevoUsuario").value = "";
            document.getElementById("nuevaContraseña").value = "";
            document.getElementById("fotoInput").value = "";
            document.getElementById("registroFotoPreview").src = FOTO_POR_DEFECTO;
            
            registroBox.style.display = "none";
            loginBox.style.display = "block";
        } catch (error) {
            alert("Ocurrió un error al guardar. Es posible que el almacenamiento esté lleno.");
        }
    }

    // --- AQUÍ ESTÁ EL CÓDIGO NUEVO PARA COMPRIMIR LA IMAGEN ---
    if (fotoArchivo) {
        const lector = new FileReader();
        lector.onload = function(e) {
            // Creamos un objeto de imagen temporal en memoria
            const img = new Image();
            img.onload = function() {
                // Creamos un 'canvas' para dibujar la imagen más pequeña
                const canvas = document.createElement("canvas");
                const MAX_WIDTH = 150; // Ancho máximo del avatar
                const MAX_HEIGHT = 150; // Alto máximo del avatar
                
                canvas.width = MAX_WIDTH;
                canvas.height = MAX_HEIGHT;
                
                // Dibujamos la imagen redimensionada en el canvas
                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0, MAX_WIDTH, MAX_HEIGHT);
                
                // Convertimos el canvas a un texto Base64 de formato JPEG con 70% de calidad
                const fotoComprimida = canvas.toDataURL("image/jpeg", 0.7);
                
                // Ahora sí, guardamos el usuario con la foto súper ligera
                guardarUsuario(fotoComprimida);
            };
            img.src = e.target.result;
        };
        lector.readAsDataURL(fotoArchivo);
    } else {
        guardarUsuario(FOTO_POR_DEFECTO);
    }
}

// --- LÓGICA DE LOGIN ---
function entrar() {
    const usuarioInput = document.getElementById("usuarioLogin").value.trim();
    const contrasenaInput = document.getElementById("contraseñaLogin").value.trim();

    if (!usuarioInput || !contrasenaInput) {
        alert("Introduce tu usuario y contraseña.");
        return;
    }

    const usuariosRegistrados = JSON.parse(localStorage.getItem("db_usuarios")) || [];

    // Buscar si existe el usuario y coincide la contraseña
    const usuarioEncontrado = usuariosRegistrados.find(
        u => u.nombre.toLowerCase() === usuarioInput.toLowerCase() && u.password === contrasenaInput
    );

    if (usuarioEncontrado) {
        // Guardamos la sesión activa en LocalStorage
        localStorage.setItem("usuarioLogueado", JSON.stringify({
            nombre: usuarioEncontrado.nombre,
            foto: usuarioEncontrado.foto
        }));

        document.getElementById("usuarioLogin").value = "";
        document.getElementById("contraseñaLogin").value = "";
        loginBox.style.display = "none";
        
        actualizarInterfazUsuario();
        alert(`¡Bienvenido de nuevo, ${usuarioEncontrado.nombre}!`);
    } else {
        alert("Usuario o contraseña incorrectos.");
    }
}

// --- LOGOUT (CERRAR SESIÓN) ---
function cerrarSesion() {
    localStorage.removeItem("usuarioLogueado");
    perfilBox.style.display = "none";
    actualizarInterfazUsuario();
    alert("Has cerrado sesión.");
}