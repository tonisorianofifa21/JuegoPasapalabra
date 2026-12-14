const API_BASE = '../BackEnd';
const TIEMPO_FEEDBACK_MS = 900;

const estadoJuego = {
  rosco: [],
  indiceActual: 0,
  tiempoRestante: 180,
  aciertos: 0,
  fallos: 0,
  sinResponder: 0,
  finalizada: false,
  motivoFin: null,
  bloqueado: false,
  temporizadorId: null
};

// Referencias al DOM
const pantallaInicio = document.getElementById('pantalla-inicio');
const pantallaJuego = document.getElementById('pantalla-juego');
const pantallaFinal = document.getElementById('pantalla-final');

const btnEmpezar = document.getElementById('btn-empezar');
const btnRepetir = document.getElementById('btn-repetir');
const btnPasapalabra = document.getElementById('btn-pasapalabra');

const contenedorRosco = document.getElementById('rosco');
const textoTiempo = document.getElementById('tiempo');
const letraActualEl = document.getElementById('letra-actual');
const tipoActualEl = document.getElementById('tipo-actual');
const pistaEl = document.getElementById('pista');
const opcionesEl = document.getElementById('opciones');
const aciertosEl = document.getElementById('aciertos');
const fallosEl = document.getElementById('fallos');

const tituloFinalEl = document.getElementById('titulo-final');
const mensajeFinalEl = document.getElementById('mensaje-final');
const resAciertosEl = document.getElementById('res-aciertos');
const resFallosEl = document.getElementById('res-fallos');
const resSinEl = document.getElementById('res-sin');

function mostrarPantalla(pantallaActiva) {
  pantallaInicio.classList.add('oculto');
  pantallaJuego.classList.add('oculto');
  pantallaFinal.classList.add('oculto');
  pantallaActiva.classList.remove('oculto');
}

function formatearTiempo(segundos) {
  const seguro = Math.max(0, Math.floor(Number(segundos) || 0));
  const mins = Math.floor(seguro / 60);
  const segs = seguro % 60;
  return `${mins}:${String(segs).padStart(2, '0')}`;
}

function detenerTemporizador() {
  if (estadoJuego.temporizadorId !== null) {
    clearInterval(estadoJuego.temporizadorId);
    estadoJuego.temporizadorId = null;
  }
}

function establecerControlesHabilitados(habilitados) {
  const activo = Boolean(habilitados) && !estadoJuego.finalizada && !estadoJuego.bloqueado;
  btnPasapalabra.disabled = !activo;
  opcionesEl.querySelectorAll('.btn-opcion').forEach((boton) => {
    boton.disabled = !activo;
  });
}

function iniciarTemporizador() {
  detenerTemporizador();
  textoTiempo.textContent = formatearTiempo(estadoJuego.tiempoRestante);

  estadoJuego.temporizadorId = setInterval(async () => {
    if (estadoJuego.finalizada) {
      detenerTemporizador();
      return;
    }

    estadoJuego.tiempoRestante = Math.max(0, estadoJuego.tiempoRestante - 1);
    textoTiempo.textContent = formatearTiempo(estadoJuego.tiempoRestante);

    if (estadoJuego.tiempoRestante <= 0) {
      detenerTemporizador();
      await enviarAccion('pasar', null, true);
    }
  }, 1000);
}

function renderizarRosco() {
  contenedorRosco.querySelectorAll('.letra').forEach((nodo) => nodo.remove());

  const total = estadoJuego.rosco.length;
  if (total === 0) return;

  const radio = contenedorRosco.offsetWidth * 0.39;

  estadoJuego.rosco.forEach((casilla, indice) => {
    const circulo = document.createElement('div');
    circulo.className = 'letra';
    circulo.textContent = casilla.letra;

    if (
      casilla.estado === 'acierto' ||
      casilla.estado === 'fallo' ||
      casilla.estado === 'pasada'
    ) {
      circulo.classList.add(casilla.estado);
    }

    if (!estadoJuego.finalizada && indice === estadoJuego.indiceActual) {
      circulo.classList.add('actual');
    }

    const angulo = -90 + (360 / total) * indice;
    circulo.style.transform = `rotate(${angulo}deg) translate(${radio}px) rotate(${-angulo}deg)`;

    contenedorRosco.appendChild(circulo);
  });
}

function actualizarMarcadores() {
  aciertosEl.textContent = estadoJuego.aciertos;
  fallosEl.textContent = estadoJuego.fallos;
  textoTiempo.textContent = formatearTiempo(estadoJuego.tiempoRestante);
}

function renderizarPreguntaActual() {
  const casilla = estadoJuego.rosco[estadoJuego.indiceActual];
  if (!casilla) return;

  letraActualEl.textContent = casilla.letra;
  tipoActualEl.textContent = `${casilla.tipo} ${casilla.letra}`;
  pistaEl.textContent = casilla.pista;

  opcionesEl.innerHTML = '';
  casilla.opciones.forEach((opcion) => {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'btn-opcion';
    boton.textContent = opcion;
    boton.addEventListener('click', () => {
      enviarAccion('responder', opcion);
    });
    opcionesEl.appendChild(boton);
  });

  actualizarMarcadores();
  establecerControlesHabilitados(true);
}

function aplicarFeedbackRespuesta(ultimoResultado) {
  if (!ultimoResultado) return;

  const botones = opcionesEl.querySelectorAll('.btn-opcion');
  botones.forEach((boton) => {
    boton.disabled = true;
    if (boton.textContent === ultimoResultado.respuestaCorrecta) {
      boton.classList.add('correcta');
    } else if (
      !ultimoResultado.esCorrecta &&
      boton.textContent === ultimoResultado.respuestaUsuario
    ) {
      boton.classList.add('incorrecta');
    }
  });
}

function mostrarPantallaFinal() {
  detenerTemporizador();
  renderizarRosco();
  actualizarMarcadores();

  resAciertosEl.textContent = estadoJuego.aciertos;
  resFallosEl.textContent = estadoJuego.fallos;
  resSinEl.textContent = estadoJuego.sinResponder;

  if (estadoJuego.motivoFin === 'tiempo') {
    tituloFinalEl.textContent = '¡Se acabó el tiempo!';
    mensajeFinalEl.textContent = 'Has agotado los 3 minutos del rosco navideño.';
  } else {
    tituloFinalEl.textContent = '¡Rosco completado!';
    mensajeFinalEl.textContent = 'Has recorrido todas las letras de la partida.';
  }

  mostrarPantalla(pantallaFinal);
}

function sincronizarEstado(datos) {
  if (Array.isArray(datos.rosco)) {
    estadoJuego.rosco = datos.rosco;
  }
  if (typeof datos.indiceActual === 'number') {
    estadoJuego.indiceActual = datos.indiceActual;
  }
  if (typeof datos.tiempoRestante === 'number') {
    estadoJuego.tiempoRestante = datos.tiempoRestante;
  }
  if (typeof datos.aciertos === 'number') {
    estadoJuego.aciertos = datos.aciertos;
  }
  if (typeof datos.fallos === 'number') {
    estadoJuego.fallos = datos.fallos;
  }
  if (typeof datos.sinResponder === 'number') {
    estadoJuego.sinResponder = datos.sinResponder;
  }
  estadoJuego.finalizada = Boolean(datos.finalizada);
  estadoJuego.motivoFin = datos.motivoFin || null;
}

function esperar(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function enviarAccion(accion, respuesta = null, silenciosoSiError = false) {
  if (estadoJuego.bloqueado || estadoJuego.finalizada) return;
  estadoJuego.bloqueado = true;
  establecerControlesHabilitados(false);

  try {
    const payload = respuesta !== null ? { accion, respuesta } : { accion };
    const peticion = await fetch(`${API_BASE}/accion.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify(payload)
    });
    const datos = await peticion.json();

    if (!peticion.ok || !datos.ok) {
      if (!silenciosoSiError) {
        alert(datos.error || 'No se pudo procesar la jugada.');
      }
      return;
    }

    const huboRespuesta = accion === 'responder' && datos.ultimoResultado;
    if (huboRespuesta) {
      aplicarFeedbackRespuesta(datos.ultimoResultado);
      await esperar(TIEMPO_FEEDBACK_MS);
    }

    sincronizarEstado(datos);
    renderizarRosco();

    if (estadoJuego.finalizada) {
      mostrarPantallaFinal();
    } else {
      renderizarPreguntaActual();
    }
  } catch (error) {
    if (!silenciosoSiError) {
      alert(`Error de conexión con el servidor: ${error.message}`);
    }
  } finally {
    estadoJuego.bloqueado = false;
    if (!estadoJuego.finalizada) {
      establecerControlesHabilitados(true);
    }
  }
}

async function iniciarPartida() {
  if (estadoJuego.bloqueado) return;
  estadoJuego.bloqueado = true;
  detenerTemporizador();

  try {
    const respuesta = await fetch(`${API_BASE}/iniciar.php`, {
      method: 'POST',
      credentials: 'same-origin'
    });
    const datos = await respuesta.json();

    if (!respuesta.ok || !datos.ok) {
      alert(datos.error || 'No se pudo iniciar la partida.');
      return;
    }

    estadoJuego.rosco = datos.rosco;
    estadoJuego.indiceActual = datos.indiceActual;
    estadoJuego.tiempoRestante = datos.tiempoRestante;
    estadoJuego.aciertos = datos.aciertos;
    estadoJuego.fallos = datos.fallos;
    estadoJuego.sinResponder = datos.rosco.length;
    estadoJuego.finalizada = false;
    estadoJuego.motivoFin = null;

    mostrarPantalla(pantallaJuego);
    renderizarRosco();
    renderizarPreguntaActual();
    iniciarTemporizador();
  } catch (error) {
    alert(`Error de conexión al iniciar la partida: ${error.message}`);
  } finally {
    estadoJuego.bloqueado = false;
    establecerControlesHabilitados(true);
  }
}

btnEmpezar.addEventListener('click', iniciarPartida);
btnRepetir.addEventListener('click', iniciarPartida);
btnPasapalabra.addEventListener('click', () => enviarAccion('pasar'));

window.addEventListener('resize', () => {
  if (!pantallaJuego.classList.contains('oculto')) {
    renderizarRosco();
  }
});

document.addEventListener('visibilitychange', async () => {
  if (
    document.visibilityState === 'visible' &&
    !pantallaJuego.classList.contains('oculto') &&
    !estadoJuego.finalizada &&
    !estadoJuego.bloqueado
  ) {
    await enviarAccion('pasar', null, true);
  }
});