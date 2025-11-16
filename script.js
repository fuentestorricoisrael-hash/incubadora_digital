// IA Simulada - Chatbot
let chatOpen = false;
let knowledgeBase = {
    registro: "Puedes registrarte en la página de registro proporcionando tus datos personales y de negocio.",
    diagnostico: "El diagnóstico evalúa tus conocimientos con preguntas adaptadas a tu nivel. Responde al menos una pregunta por nivel.",
    perfil: "Tu perfil se genera automáticamente basado en tus respuestas y se actualiza con cada interacción.",
    comentarios: "En la sección de comentarios puedes publicar dudas y recibir respuestas de nuestra IA y otros usuarios.",
    notificaciones: "Las notificaciones te mantienen informado sobre eventos, comunidades y novedades relevantes para tu perfil.",
    colaborador: "Como colaborador puedes ofrecer talleres, mentorías y compartir tu experiencia con otros emprendedores.",
    ayuda: "Puedo ayudarte con información sobre registro, diagnóstico, perfil, comentarios, notificaciones y colaboradores."
};

// Datos simulados para la aplicación
let userData = JSON.parse(localStorage.getItem('childfundUser')) || {};
let comentarios = JSON.parse(localStorage.getItem('childfundComentarios')) || [];
let notificaciones = JSON.parse(localStorage.getItem('childfundNotificaciones')) || [
    {
        tipo: "evento",
        titulo: "Taller de Marketing Digital",
        contenido: "Únete a nuestro taller gratuito de marketing digital este sábado a las 10:00 AM.",
        fecha: "2023-11-15"
    },
    {
        tipo: "comunidad",
        titulo: "Nueva Comunidad: Emprendedores Tech",
        contenido: "Se ha creado una nueva comunidad para emprendedores del sector tecnológico.",
        fecha: "2023-11-10"
    },
    {
        tipo: "fecha",
        titulo: "Recordatorio: Completar Diagnóstico",
        contenido: "No olvides completar tu diagnóstico para obtener un perfil más preciso.",
        fecha: "2023-11-08"
    }
];

// Inicialización cuando se carga la página
document.addEventListener('DOMContentLoaded', function() {
    // Verificar si estamos en la página de perfil y cargar datos
    if (window.location.pathname.includes('perfil.html')) {
        cargarPerfil();
    }
    
    // Verificar si estamos en la página de comentarios y cargar comentarios
    if (window.location.pathname.includes('comentarios.html')) {
        cargarComentarios();
        document.getElementById('comentario-form').addEventListener('submit', publicarComentario);
    }
    
    // Verificar si estamos en la página de notificaciones y cargar notificaciones
    if (window.location.pathname.includes('notificaciones.html')) {
        cargarNotificaciones();
    }
    
    // Verificar si estamos en la página de diagnóstico y configurar preguntas
    if (window.location.pathname.includes('diagnostico.html')) {
        configurarDiagnostico();
    }
    
    // Configurar formulario de registro
    if (window.location.pathname.includes('registro.html')) {
        document.getElementById('registro-form').addEventListener('submit', procesarRegistro);
    }
    
    // Configurar formulario de colaborador
    if (window.location.pathname.includes('colaborador.html')) {
        document.getElementById('colaborador-form').addEventListener('submit', procesarColaborador);
    }
    
    // Inicializar chatbot
    inicializarChatbot();
});

// Funciones del chatbot
function toggleChat() {
    const chatWindow = document.getElementById('chat-window');
    chatOpen = !chatOpen;
    
    if (chatOpen) {
        chatWindow.style.display = 'flex';
    } else {
        chatWindow.style.display = 'none';
    }
}

function sendMessage() {
    const input = document.getElementById('chat-input');
    const message = input.value.trim();
    
    if (message === '') return;
    
    // Agregar mensaje del usuario
    addMessage(message, 'user');
    input.value = '';
    
// URL de tu Webhook N8N (Asegúrate de usar la URL correcta)
    const n8nWebhookUrl = 'https://israelfuentes.app.n8n.cloud/webhook-test/Innova';

    // Realizar la solicitud POST a N8N
    fetch(n8nWebhookUrl, {
        method: 'POST', // Usamos POST
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            // Datos que se enviarán a N8N
            user_question: message,
            user_name: userData.nombre || 'Usuario Anónimo', // Usa userData que ya está disponible
            timestamp: new Date().toISOString()
        })
    })
    .then(response => {
        // Muestra un mensaje de confirmación al usuario
        if (response.ok) {
            addMessage('Mensaje enviado al servidor. Un asistente te responderá pronto.', 'bot');
        } else {
            addMessage('Error al conectar con el servidor.', 'bot');
        }
    })
    .catch(error => {
        console.error('Fetch error:', error);
        addMessage('Error de red. Revisa la conexión.', 'bot');
    });
    .then(response => {
        // Verifica si la solicitud HTTP fue exitosa (código 200)
        if (response.ok) {
            // AHORA PROCESAMOS LA RESPUESTA JSON REAL DE N8N
            return response.json(); 
        } else {
            addMessage('Error al conectar con el servidor.', 'bot');
            throw new Error('Server response not ok'); // Lanza un error para ser capturado por .catch
        }
    })
    .then(data => {
        // 'data' es el JSON que N8N te envía (ej: { "response_message": "..." })
        const iaResponseText = data.response_message || 'Asistente IA sin respuesta específica.';
        
        // Muestra la respuesta REAL de la IA en el chat:
        addMessage(iaResponseText, 'bot');
    })
    .catch(error => {
        console.error('Fetch error:', error);
        addMessage('Error de red o CORS. Revisa la conexión.', 'bot');
    });
} // Final de sendMessage()
}

function addMessage(text, sender) {
    const messagesContainer = document.getElementById('chat-messages');
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message');
    messageDiv.classList.add(sender === 'user' ? 'user-message' : 'bot-message');
    
    const messageText = document.createElement('p');
    messageText.textContent = text;
    messageDiv.appendChild(messageText);
    
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function responderIA(mensaje) {
    mensaje = mensaje.toLowerCase();
    
    // Respuestas predefinidas basadas en palabras clave
    if (mensaje.includes('hola') || mensaje.includes('buenos días') || mensaje.includes('buenas tardes')) {
        return '¡Hola! ¿En qué puedo ayudarte hoy?';
    }
    
    if (mensaje.includes('registro') || mensaje.includes('registrarse')) {
        return knowledgeBase.registro;
    }
    
    if (mensaje.includes('diagnóstico') || mensaje.includes('evaluación')) {
        return knowledgeBase.diagnostico;
    }
    
    if (mensaje.includes('perfil')) {
        return knowledgeBase.perfil;
    }
    
    if (mensaje.includes('comentario') || mensaje.includes('duda')) {
        return knowledgeBase.comentarios;
    }
    
    if (mensaje.includes('notificación') || mensaje.includes('evento')) {
        return knowledgeBase.notificaciones;
    }
    
    if (mensaje.includes('colaborador') || mensaje.includes('voluntario')) {
        return knowledgeBase.colaborador;
    }
    
    if (mensaje.includes('gracias')) {
        return '¡De nada! Estoy aquí para ayudarte. ¿Hay algo más en lo que pueda asistirte?';
    }
    
    if (mensaje.includes('adiós') || mensaje.includes('chao') || mensaje.includes('hasta luego')) {
        return '¡Hasta luego! Recuerda que puedes volver cuando quieras. ¡Éxito en tu emprendimiento!';
    }
    
    // Si no coincide con ninguna palabra clave, buscar en la base de conocimiento simulada
    for (let key in knowledgeBase) {
        if (mensaje.includes(key)) {
            return knowledgeBase[key];
        }
    }
    
    // Respuesta por defecto
    return 'Lo siento, no entiendo completamente tu pregunta. ¿Podrías reformularla? Puedo ayudarte con información sobre registro, diagnóstico, perfil, comentarios, notificaciones y colaboradores.';
}

function inicializarChatbot() {
    // Agregar evento para enviar mensaje con Enter
    document.getElementById('chat-input').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
}

// Funciones para el registro
function procesarRegistro(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const userInfo = {
        nombre: formData.get('nombre'),
        email: formData.get('email'),
        negocio: formData.get('negocio'),
        ubicacion: formData.get('ubicacion'),
        fechaRegistro: new Date().toISOString().split('T')[0]
    };
    
    // Guardar en localStorage
    userData = { ...userData, ...userInfo };
    localStorage.setItem('childfundUser', JSON.stringify(userData));
    
    // Redirigir al diagnóstico
    window.location.href = 'diagnostico.html';
}

// Funciones para el diagnóstico
function configurarDiagnostico() {
    // Preguntas predefinidas por nivel
    const preguntas = {
        basico: [
            "Identifica tus clientes y valor agregado.",
            "Describe brevemente tu producto o servicio.",
            "¿Cuál es tu principal canal de venta?",
            "Menciona tres competidores directos.",
            "¿Qué te diferencia de la competencia?"
        ],
        intermedio: [
            "Describe tu modelo de negocio.",
            "¿Cómo segmentas tu mercado objetivo?",
            "Explica tu estrategia de precios.",
            "¿Qué métricas utilizas para medir el éxito?",
            "Describe tu proceso de adquisición de clientes."
        ],
        avanzado: [
            "Explica tu estrategia de expansión.",
            "¿Cómo manejas la escalabilidad de tu negocio?",
            "Describe tu plan de financiamiento a largo plazo.",
            "¿Qué innovaciones planeas implementar?",
            "Explica tu estrategia de retención de clientes."
        ]
    };
    
    const contenedorPreguntas = document.getElementById('preguntas');
    
    // Crear preguntas para cada nivel
    for (let nivel in preguntas) {
        const nivelDiv = document.createElement('div');
        nivelDiv.className = 'nivel';
        
        const titulo = document.createElement('h3');
        titulo.textContent = `Nivel ${nivel.charAt(0).toUpperCase() + nivel.slice(1)}`;
        nivelDiv.appendChild(titulo);
        
        preguntas[nivel].forEach((pregunta, index) => {
            const preguntaDiv = document.createElement('div');
            preguntaDiv.className = 'pregunta';
            
            const label = document.createElement('label');
            label.innerHTML = `<input type="checkbox" name="pregunta-${nivel}-${index}"> ${pregunta}`;
            preguntaDiv.appendChild(label);
            
            const textarea = document.createElement('textarea');
            textarea.placeholder = 'Escribe tu respuesta aquí...';
            textarea.name = `respuesta-${nivel}-${index}`;
            preguntaDiv.appendChild(textarea);
            
            nivelDiv.appendChild(preguntaDiv);
        });
        
        contenedorPreguntas.appendChild(nivelDiv);
    }
}

function evaluarDiagnostico() {
    // Recopilar respuestas
    const respuestas = {};
    const checkboxes = document.querySelectorAll('input[type="checkbox"]:checked');
    
    if (checkboxes.length === 0) {
        alert('Por favor, selecciona al menos una pregunta para responder.');
        return;
    }
    
    checkboxes.forEach(checkbox => {
        const name = checkbox.name;
        const textarea = document.querySelector(`textarea[name="respuesta-${name.split('-').slice(1).join('-')}"]`);
        
        if (textarea && textarea.value.trim() !== '') {
            respuestas[name] = textarea.value;
        }
    });
    
    // Guardar respuestas en el perfil del usuario
    userData.diagnostico = respuestas;
    userData.nivel = determinarNivel(respuestas);
    userData.fechaDiagnostico = new Date().toISOString().split('T')[0];
    
    localStorage.setItem('childfundUser', JSON.stringify(userData));
    
    // Redirigir al perfil
    window.location.href = 'perfil.html';
}

function determinarNivel(respuestas) {
    const numRespuestas = Object.keys(respuestas).length;
    
    if (numRespuestas <= 2) return 'Principiante';
    if (numRespuestas <= 4) return 'Intermedio';
    return 'Avanzado';
}

// Funciones para el perfil
function cargarPerfil() {
    const perfilInfo = document.getElementById('perfil-info');
    
    if (Object.keys(userData).length === 0) {
        perfilInfo.innerHTML = '<p>No hay datos de perfil disponibles. Completa el registro y diagnóstico primero.</p>';
        return;
    }
    
    let html = `
        <div class="perfil-card">
            <h2>Información Personal</h2>
            <div class="perfil-info">
                <div class="info-item">
                    <strong>Nombre:</strong>
                    <span>${userData.nombre || 'No especificado'}</span>
                </div>
                <div class="info-item">
                    <strong>Email:</strong>
                    <span>${userData.email || 'No especificado'}</span>
                </div>
                <div class="info-item">
                    <strong>Negocio:</strong>
                    <span>${userData.negocio || 'No especificado'}</span>
                </div>
                <div class="info-item">
                    <strong>Ubicación:</strong>
                    <span>${userData.ubicacion || 'No especificado'}</span>
                </div>
            </div>
        </div>
    `;
    
    if (userData.diagnostico) {
        html += `
            <div class="perfil-card">
                <h2>Diagnóstico</h2>
                <div class="perfil-info">
                    <div class="info-item">
                        <strong>Nivel:</strong>
                        <span>${userData.nivel || 'No evaluado'}</span>
                    </div>
                    <div class="info-item">
                        <strong>Fecha de evaluación:</strong>
                        <span>${userData.fechaDiagnostico || 'No especificada'}</span>
                    </div>
                    <div class="info-item">
                        <strong>Preguntas respondidas:</strong>
                        <span>${Object.keys(userData.diagnostico).length}</span>
                    </div>
                </div>
            </div>
        `;
    }
    
    if (userData.recomendaciones) {
        html += `
            <div class="perfil-card">
                <h2>Recomendaciones de la IA</h2>
                <p>${userData.recomendaciones}</p>
            </div>
        `;
    }
    
    perfilInfo.innerHTML = html;
}

function modificarPerfil() {
    // En una implementación real, esto abriría un formulario de edición
    alert('Función de modificación de perfil. En una implementación completa, esto permitiría editar la información del perfil.');
}

// Funciones para comentarios
function cargarComentarios() {
    const listaComentarios = document.getElementById('lista-comentarios');
    
    if (comentarios.length === 0) {
        listaComentarios.innerHTML = '<p>No hay comentarios aún. ¡Sé el primero en publicar!</p>';
        return;
    }
    
    let html = '';
    comentarios.forEach(comentario => {
        html += `
            <div class="comentario">
                <div class="comentario-header">
                    <span>${comentario.autor || 'Usuario'}</span>
                    <span>${comentario.fecha}</span>
                </div>
                <p>${comentario.texto}</p>
                ${comentario.respuestaIA ? `<div class="respuesta-ia"><strong>IA:</strong> ${comentario.respuestaIA}</div>` : ''}
            </div>
        `;
    });
    
    listaComentarios.innerHTML = html;
}

function publicarComentario(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const texto = formData.get('comentario');
    
    if (texto.trim() === '') {
        alert('Por favor, escribe un comentario antes de publicar.');
        return;
    }
    
    const nuevoComentario = {
        id: Date.now(),
        autor: userData.nombre || 'Usuario Anónimo',
        texto: texto,
        fecha: new Date().toLocaleDateString('es-ES'),
        respuestaIA: generarRespuestaIA(texto)
    };
    
    comentarios.unshift(nuevoComentario);
    localStorage.setItem('childfundComentarios', JSON.stringify(comentarios));
    
    // Limpiar formulario
    e.target.reset();
    
    // Recargar comentarios
    cargarComentarios();
}

function generarRespuestaIA(texto) {
    // Simular análisis de IA para generar respuesta
    const respuestasPosibles = [
        "Gracias por tu comentario. Te recomiendo revisar nuestra sección de recursos para más información.",
        "Interesante punto. ¿Has considerado aplicar esta estrategia en tu negocio?",
        "Basado en tu comentario, te sugiero explorar nuevas oportunidades de mercado.",
        "Tu observación es valiosa. Te invito a participar en nuestros próximos talleres.",
        "Comprendo tu inquietud. La adaptabilidad es clave en el emprendimiento actual."
    ];
    
    return respuestasPosibles[Math.floor(Math.random() * respuestasPosibles.length)];
}

// Funciones para notificaciones
function cargarNotificaciones() {
    const listaNotificaciones = document.getElementById('notificaciones-lista');
    
    if (notificaciones.length === 0) {
        listaNotificaciones.innerHTML = '<p>No hay notificaciones en este momento.</p>';
        return;
    }
    
    let html = '';
    notificaciones.forEach(notificacion => {
        html += `
            <div class="notificacion ${notificacion.tipo}">
                <h3>${notificacion.titulo}</h3>
                <p>${notificacion.contenido}</p>
                <div class="fecha">${notificacion.fecha}</div>
            </div>
        `;
    });
    
    listaNotificaciones.innerHTML = html;
}

// Funciones para colaborador
function procesarColaborador(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const colaboradorInfo = {
        dedicacion: formData.get('dedicacion'),
        talleres: formData.get('talleres'),
        contacto: formData.get('contacto'),
        fechaRegistro: new Date().toISOString().split('T')[0],
        rol: 'colaborador'
    };
    
    // Guardar en localStorage
    userData = { ...userData, ...colaboradorInfo };
    localStorage.setItem('childfundUser', JSON.stringify(userData));
    
    alert('¡Registro como colaborador completado! Gracias por tu interés en apoyar a nuestra comunidad.');
    
    // Redirigir al inicio
    window.location.href = 'index.html';
}

function confirmarGPS() {
    // Simular confirmación de ubicación GPS
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function(position) {
                alert(`Ubicación confirmada: Latitud ${position.coords.latitude}, Longitud ${position.coords.longitude}`);
            },
            function(error) {
                // Simular ubicación si el usuario deniega el permiso
                alert('Ubicación simulada: Ciudad Central, Región Metropolitana');
            }
        );
    } else {
        alert('Geolocalización no soportada por este navegador. Ubicación simulada: Ciudad Central, Región Metropolitana');
    }
}

// Función para simular actualización de IA
function simularActualizacionIA() {
    // Simular "navegación web" para actualizar conocimiento
    const nuevosConocimientos = [
        "Nuevas tendencias en emprendimiento digital para 2023",
        "Estrategias efectivas de marketing en redes sociales",
        "Herramientas gratuitas para emprendedores",
        "Casos de éxito de emprendedores locales"
    ];
    
    const conocimientoAleatorio = nuevosConocimientos[Math.floor(Math.random() * nuevosConocimientos.length)];
    knowledgeBase.actualizacion = `He actualizado mi conocimiento con: ${conocimientoAleatorio}`;
    
    alert('IA actualizada con nueva información: ' + conocimientoAleatorio);
    
    // Agregar notificación sobre la actualización
    const nuevaNotificacion = {
        tipo: "fecha",
        titulo: "IA Actualizada",
        contenido: `La IA se ha actualizado con: ${conocimientoAleatorio}`,
        fecha: new Date().toISOString().split('T')[0]
    };
    
    notificaciones.unshift(nuevaNotificacion);
    localStorage.setItem('childfundNotificaciones', JSON.stringify(notificaciones));

}

