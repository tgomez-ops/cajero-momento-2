
// SISTEMA DE CAJERO AUTOMÁTICO - JAVASCRIPT


console.log("iniciando...");


// 1. ESTRUCTURA DE DATOS Y VARIABLES GLOBALES


// Base de  usuarios
let usuarios = [
    {
        id: 1,
        identificacion: "12345678",
        usuario: "admin",
        correo: "admin@banco.com",
        clave: "1234",
        saldo: 100000,
        intentosFallidos: 0,
        bloqueado: false,
        fechaBloqueo: null,
        historial: [
            {
                fecha: new Date().toLocaleString(),
                concepto: "Saldo Inicial",
                valor: 100000,
                tipo: "consignacion",
                saldoAnterior: 0,
                saldoNuevo: 100000
            }
        ]
    }
];

//  almacenar el usuario actual
let usuarioActual = null;

// Constantes del sistema
const MAX_INTENTOS = 3;
const TIEMPO_BLOQUEO = 24 * 60 * 60 * 1000; // 24 horas en milisegundos

// 2. FUNCIONES DE UTILIDAD Y VALIDACIÓN


/**
 * Función para formatear números como moneda colombiana
 * @param {number} numero - Número a formatear
 * @returns {string} - Número formateado como moneda
 */
function formatearMoneda(numero) {
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0
    }).format(numero);
}

/**
 * Función para validar si una cadena contiene solo números
 * @param {string} str - Cadena a validar
 * @returns {boolean} - True si solo contiene números
 */
function esNumero(str) {
    return /^\d+$/.test(str) && str.length > 0;
}

/**
 * Función para validar email
 * @param {string} email - Email a validar
 * @returns {boolean} - True si el email es válido
 */
function validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

/**
 * Función para generar ID único para nuevos usuarios
 * @returns {number} - Nuevo ID único
 */
function generarNuevoId() {
    return usuarios.length > 0 ? Math.max(...usuarios.map(u => u.id)) + 1 : 1;
}


// 3. PRINCIPALES DEL MENÚ


/**
 * Función principal para iniciar el sistema
 */
function iniciarSistema() {
    console.clear();
    console.log("SISTEMA DE CAJERO AUTOMÁTICO INICIADO");
    console.log("=".repeat(50));
    mostrarMenuPrincipal();
}

/**
 * Función para mostrar el menú principal
 */
function mostrarMenuPrincipal() {
    console.clear();
    console.log("=".repeat(50));
    console.log("         SISTEMA BANCARIO - MENÚ PRINCIPAL");
    console.log("=".repeat(50));
    console.log("1. Iniciar Sesión");
    console.log("2. Registrar Nuevo Usuario");
    console.log("3. Validar Credenciales");
    console.log("4. Salir del Sistema");
    console.log("=".repeat(50));
    
    let opcion = prompt("Seleccione una opción (1-4):");
    validarOpcionMenuPrincipal(opcion);
}

/**
 * Función para validar la opción seleccionada en el menú principal
 * @param {string} opcion - Opción seleccionada por el usuario
 */
function validarOpcionMenuPrincipal(opcion) {
    switch(opcion) {
        case "1":
            iniciarSesion();
            break;
        case "2":
            registrarUsuario();
            break;
        case "3":
            validarCredenciales();
            break;
        case "4":
            salirSistema();
            break;
        case null:
            // Usuario canceló, volver al menú
            mostrarMenuPrincipal();
            break;
        default:
            alert("Opción inválida. Por favor seleccione una opción válida (1-4).");
            mostrarMenuPrincipal();
            break;
    }
}


// 4.AUTENTICACIÓN


/**
 * Función para iniciar sesión (validar usuario y contraseña)
 */
function iniciarSesion() {
    console.clear();
    console.log("=".repeat(40));
    console.log("         INICIAR SESIÓN");
    console.log("=".repeat(40));
    
    let usuario = prompt("Ingrese su usuario:");
    
    // Validar cancelación
    if (usuario === null) {
        mostrarMenuPrincipal();
        return;
    }
    
    let clave = prompt("Ingrese su contraseña:");
    
    // Validar cancelación
    if (clave === null) {
        mostrarMenuPrincipal();
        return;
    }
    
    // Validar que los campos no estén vacíos
    if (!usuario || !clave || usuario.trim() === "" || clave.trim() === "") {
        alert("Por favor complete todos los campos.");
        iniciarSesion();
        return;
    }
    
    // Buscar usuario en la base de datos
    let usuarioEncontrado = usuarios.find(u => u.usuario === usuario.trim());
    
    if (!usuarioEncontrado) {
        alert("Usuario no encontrado.");
        mostrarMenuPrincipal();
        return;
    }
    
    // Verificar si la cuenta está bloqueada
    if (usuarioEncontrado.bloqueado) {
        alert("Cuenta bloqueada por 24 horas debido a intentos fallidos.\nComuníquese con su banco.");
        mostrarMenuPrincipal();
        return;
    }
    
    // Validar contraseña
    if (usuarioEncontrado.clave === clave) {
        // Login exitoso
        usuarioActual = usuarioEncontrado;
        usuarioEncontrado.intentosFallidos = 0; // Resetear intentos fallidos
        
        // Agregar registro de inicio de sesión al historial
        agregarTransaccion("Inicio de Sesión", 0, "login");
        
        alert("Inicio de sesión exitoso!\nBienvenido " + usuarioEncontrado.usuario);
        mostrarMenuTransacciones();
    } else {
        // Contraseña incorrecta
        usuarioEncontrado.intentosFallidos++;
        let intentosRestantes = MAX_INTENTOS - usuarioEncontrado.intentosFallidos;
        
        if (intentosRestantes > 0) {
            alert(`Contraseña incorrecta.\nIntentos restantes: ${intentosRestantes}`);
            iniciarSesion();
        } else {
            usuarioEncontrado.bloqueado = true;
            usuarioEncontrado.fechaBloqueo = new Date();
            alert("Cuenta bloqueada por 5 horas debido a múltiples intentos fallidos.\nComuníquese con su banco.");
            mostrarMenuPrincipal();
        }
    }
}

/**
 * Función para validar credenciales (opción 3 del menú principal)
 */
function validarCredenciales() {
    alert("Esta función permite verificar si sus credenciales son correctas sin iniciar sesión.");
    iniciarSesion();
}

/**
 * Función para registrar un nuevo usuario
 */
function registrarUsuario() {
    console.clear();
    console.log("=".repeat(40));
    console.log("         REGISTRAR USUARIO");
    console.log("=".repeat(40));
    
    // Solicitar datos del usuario
    let identificacion = prompt("Ingrese su número de identificación:");
    if (identificacion === null) {
        mostrarMenuPrincipal();
        return;
    }
    
    if (!esNumero(identificacion)) {
        alert("La identificación debe contener solo números.");
        registrarUsuario();
        return;
    }
    
    // Verificar que la identificación no exista
    let identificacionExiste = usuarios.find(u => u.identificacion === identificacion);
    if (identificacionExiste) {
        alert("Ya existe un usuario con esta identificación.");
        mostrarMenuPrincipal();
        return;
    }
    
    let usuario = prompt("Ingrese su nombre de usuario:");
    if (usuario === null) {
        mostrarMenuPrincipal();
        return;
    }
    
    if (!usuario || usuario.trim() === "") {
        alert("El nombre de usuario no puede estar vacío.");
        registrarUsuario();
        return;
    }
    
    // Verificar que el usuario no exista
    let usuarioExiste = usuarios.find(u => u.usuario === usuario.trim());
    if (usuarioExiste) {
        alert("Ya existe un usuario con este nombre.");
        registrarUsuario();
        return;
    }
    
    let correo = prompt("Ingrese su correo electrónico:");
    if (correo === null) {
        mostrarMenuPrincipal();
        return;
    }
    
    if (!validarEmail(correo)) {
        alert("Ingrese un correo electrónico válido.");
        registrarUsuario();
        return;
    }
    
    let clave = prompt("Ingrese su contraseña:");
    if (clave === null) {
        mostrarMenuPrincipal();
        return;
    }
    
    if (!clave || clave.trim() === "") {
        alert("La contraseña no puede estar vacía.");
        registrarUsuario();
        return;
    }
    
    let confirmarClave = prompt("Confirme su contraseña:");
    if (confirmarClave === null) {
        mostrarMenuPrincipal();
        return;
    }
    
    if (clave !== confirmarClave) {
        alert("Las contraseñas no coinciden.");
        registrarUsuario();
        return;
    }
    
    // Crear nuevo usuario
    let nuevoUsuario = {
        id: generarNuevoId(),
        identificacion: identificacion,
        usuario: usuario.trim(),
        correo: correo.trim(),
        clave: clave,
        saldo: 0,
        intentosFallidos: 0,
        bloqueado: false,
        fechaBloqueo: null,
        historial: []
    };
    
    // Agregar usuario a la base de datos
    usuarios.push(nuevoUsuario);
    
    alert(`Usuario registrado exitosamente!\nUsuario: ${nuevoUsuario.usuario}\nSaldo inicial: ${formatearMoneda(nuevoUsuario.saldo)}`);
    
    mostrarMenuPrincipal();
}


// 5.  DEL MENÚ DE TRANSACCIONES


/**
 * menú de transacciones
 * Se muestra después de un login exitoso
 */
function mostrarMenuTransacciones() {
    console.clear();
    console.log("=".repeat(50));
    console.log("         CONSULTAS Y MOVIMIENTOS");
    console.log("=".repeat(50));
    console.log(`Usuario: ${usuarioActual.usuario}`);
    console.log(`Saldo actual: ${formatearMoneda(usuarioActual.saldo)}`);
    console.log("=".repeat(50));
    console.log("1. Retirar");
    console.log("2. Consultar Saldo");
    console.log("3. Consignar");
    console.log("4. Consultar Movimientos");
    console.log("5. Cambiar Contraseña");
    console.log("6. Salir");
    console.log("=".repeat(50));
    
    let opcion = prompt("Seleccione una opción (1-6):");
    validarOpcionTransaccion(opcion);
}

/**
 * Función para validar la opción seleccionada en el menú de transacciones
 * @param {string} opcion - Opción seleccionada por el usuario
 */
function validarOpcionTransaccion(opcion) {
    switch(opcion) {
        case "1":
            realizarRetiro();
            break;
        case "2":
            consultarSaldo();
            break;
        case "3":
            realizarConsignacion();
            break;
        case "4":
            consultarMovimientos();
            break;
        case "5":
            cambiarContrasena();
            break;
        case "6":
            cerrarSesion();
            break;
        case null:
            // Usuario canceló, volver al menú de transacciones
            mostrarMenuTransacciones();
            break;
        default:
            alert("Opción inválida. Por favor seleccione una opción válida (1-6).");
            mostrarMenuTransacciones();
            break;
    }
}

// 
// 6. TRANSACCIONES BANCARIAS
// 

/**
 * Función para realizar retiros
 */
function realizarRetiro() {
    console.clear();
    console.log("=".repeat(40));
    console.log("         RETIRAR DINERO");
    console.log("=".repeat(40));
    console.log(`Saldo disponible: ${formatearMoneda(usuarioActual.saldo)}`);
    console.log("=".repeat(40));
    
    let montoStr = prompt("Ingrese el monto a retirar:");
    
    // Validar cancelación
    if (montoStr === null) {
        mostrarMenuTransacciones();
        return;
    }
    
    // Validar que el monto sea un número válido
    if (!esNumero(montoStr)) {
        alert("Por favor ingrese un monto válido (solo números).");
        realizarRetiro();
        return;
    }
    
    let monto = parseInt(montoStr);
    
    // Validar monto mínimo
    if (monto <= 0) {
        alert("El monto debe ser mayor a cero.");
        realizarRetiro();
        return;
    }
    
    // Validar que el monto no sea mayor al saldo
    if (monto > usuarioActual.saldo) {
        alert(`Fondos insuficientes.\nSaldo disponible: ${formatearMoneda(usuarioActual.saldo)}\nMonto solicitado: ${formatearMoneda(monto)}`);
        realizarRetiro();
        return;
    }
    
    // Confirmar transacción
    let confirmacion = confirm(`¿Confirma el retiro de ${formatearMoneda(monto)}?`);
    
    if (confirmacion) {
        // Realizar el retiro
        let saldoAnterior = usuarioActual.saldo;
        usuarioActual.saldo -= monto;
        
        // Agregar transacción al historial
        agregarTransaccion("Retiro", monto, "retiro", saldoAnterior);
        
        alert(`Retiro exitoso!\nMonto retirado: ${formatearMoneda(monto)}\nSaldo actual: ${formatearMoneda(usuarioActual.saldo)}`);
    } else {
        alert("Transacción cancelada.");
    }
    
    mostrarMenuTransacciones();
}

/**
 * realizar consignaciones
 */
function realizarConsignacion() {
    console.clear();
    console.log("=".repeat(40));
    console.log("         CONSIGNAR DINERO");
    console.log("=".repeat(40));
    console.log(`Saldo actual: ${formatearMoneda(usuarioActual.saldo)}`);
    console.log("=".repeat(40));
    
    let montoStr = prompt("Ingrese el monto a consignar:");
    
    // Validar cancelación
    if (montoStr === null) {
        mostrarMenuTransacciones();
        return;
    }
    
    // Validar que el monto sea un número válido
    if (!esNumero(montoStr)) {
        alert("Por favor ingrese un monto válido (solo números).");
        realizarConsignacion();
        return;
    }
    
    let monto = parseInt(montoStr);
    
    // Validar monto mínimo
    if (monto <= 0) {
        alert("El monto debe ser mayor a cero.");
        realizarConsignacion();
        return;
    }
    
    // Confirmar transacción
    let confirmacion = confirm(`¿Confirma la consignación de ${formatearMoneda(monto)}?`);
    
    if (confirmacion) {
        // Realizar la consignación
        let saldoAnterior = usuarioActual.saldo;
        usuarioActual.saldo += monto;
        
        // Agregar transacción al historial
        agregarTransaccion("Consignación", monto, "consignacion", saldoAnterior);
        
        alert(`Consignación exitosa!\nMonto consignado: ${formatearMoneda(monto)}\nSaldo actual: ${formatearMoneda(usuarioActual.saldo)}`);
    } else {
        alert("Transacción cancelada.");
    }
    
    mostrarMenuTransacciones();
}

/**
 * consultar el saldo actual
 */
function consultarSaldo() {
    console.clear();
    console.log("=".repeat(40));
    console.log("         CONSULTA DE SALDO");
    console.log("=".repeat(40));
    
    alert(`Su saldo actual es: ${formatearMoneda(usuarioActual.saldo)}\nUsuario: ${usuarioActual.usuario}`);
    
    mostrarMenuTransacciones();
}

/**
 * consultar el historial de movimientos
 */
function consultarMovimientos() {
    console.clear();
    console.log("=".repeat(60));
    console.log("         CONSULTA DE MOVIMIENTOS");
    console.log("=".repeat(60));
    
    if (usuarioActual.historial.length === 0) {
        alert("No hay movimientos registrados.");
        mostrarMenuTransacciones();
        return;
    }
    
    // Mostrar historial en consola
    console.table(usuarioActual.historial);
    
    // Mostrar resumen en alert
    let mensaje = "HISTORIAL DE MOVIMIENTOS:\n\n";
    usuarioActual.historial.forEach((transaccion, index) => {
        mensaje += `${index + 1}. ${transaccion.fecha}\n`;
        mensaje += `   ${transaccion.concepto}: ${formatearMoneda(transaccion.valor)}\n`;
        mensaje += `   Saldo: ${formatearMoneda(transaccion.saldoNuevo)}\n\n`;
    });
    
    alert(mensaje);
    mostrarMenuTransacciones();
}

/**
 * cambiar la contraseña del usuario actual
 */
function cambiarContrasena() {
    console.clear();
    console.log("=".repeat(40));
    console.log("         CAMBIAR CONTRASEÑA");
    console.log("=".repeat(40));
    
    let claveActual = prompt("Ingrese su contraseña actual:");
    
    // Validar cancelación
    if (claveActual === null) {
        mostrarMenuTransacciones();
        return;
    }
    
    // Validar contraseña actual
    if (claveActual !== usuarioActual.clave) {
        alert("Contraseña actual incorrecta.");
        mostrarMenuTransacciones();
        return;
    }
    
    let nuevaClave = prompt("Ingrese su nueva contraseña:");
    
    // Validar cancelación
    if (nuevaClave === null) {
        mostrarMenuTransacciones();
        return;
    }
    
    // Validar que la nueva contraseña no esté vacía
    if (!nuevaClave || nuevaClave.trim() === "") {
        alert("La nueva contraseña no puede estar vacía.");
        cambiarContrasena();
        return;
    }
    
    // Validar que la nueva contraseña sea diferente
    if (nuevaClave === claveActual) {
        alert("La nueva contraseña debe ser diferente a la actual.");
        cambiarContrasena();
        return;
    }
    
    let confirmarClave = prompt("Confirme su nueva contraseña:");
    
    // Validar cancelación
    if (confirmarClave === null) {
        mostrarMenuTransacciones();
        return;
    }
    
    // Validar que las contraseñas coincidan
    if (nuevaClave !== confirmarClave) {
        alert("Las contraseñas no coinciden.");
        cambiarContrasena();
        return;
    }
    
    // Cambiar contraseña
    usuarioActual.clave = nuevaClave;
    
    // Agregar registro al historial
    agregarTransaccion("Cambio de Contraseña", 0, "cambio_clave");
    
    alert("Contraseña cambiada exitosamente.");
    mostrarMenuTransacciones();
}


// 7. FUNCIONES DE UTILIDAD DEL SISTEMA


/**
 * Función para agregar transacciones al historial
 * @param {string} concepto - Descripción de la transacción
 * @param {number} valor - Valor de la transacción
 * @param {string} tipo - Tipo de transacción (retiro, consignacion, etc.)
 * @param {number} saldoAnterior - Saldo antes de la transacción
 */
function agregarTransaccion(concepto, valor, tipo, saldoAnterior = null) {
    if (saldoAnterior === null) {
        saldoAnterior = usuarioActual.saldo;
    }
    
    let transaccion = {
        fecha: new Date().toLocaleString(),
        concepto: concepto,
        valor: valor,
        tipo: tipo,
        saldoAnterior: saldoAnterior,
        saldoNuevo: usuarioActual.saldo
    };
    
    usuarioActual.historial.push(transaccion);
}

/**
 * Función para cerrar sesión
 */
function cerrarSesion() {
    if (usuarioActual) {
        // Agregar registro de cierre de sesión
        agregarTransaccion("Cierre de Sesión", 0, "logout");
        
        alert(`Hasta luego ${usuarioActual.usuario}!\nSesión cerrada exitosamente.`);
        usuarioActual = null;
    }
    
    mostrarMenuPrincipal();
}

/**
 * Función para salir completamente del sistema
 */
function salirSistema() {
    if (usuarioActual) {
        cerrarSesion();
    } else {
        alert("Gracias por usar nuestro sistema bancario!\nHasta pronto.");
        console.clear();
        console.log("Sistema cerrado exitosamente.");
    }
}


// 8. INICIALIZACIÓN Y MENSAJES DEL SISTEMA


// Mensaje de bienvenida al cargar el archivo
console.log("SISTEMA DE CAJERO AUTOMÁTICO CARGADO");
console.log("=".repeat(50));
console.log("Para iniciar el sistema, ejecute en la consola:");
console.log("iniciarSistema()");
console.log("=".repeat(50));
console.log("Usuario de prueba: admin");
console.log("Contraseña de prueba: 1234");
console.log("Saldo inicial: $100,000");
console.log("=".repeat(50));