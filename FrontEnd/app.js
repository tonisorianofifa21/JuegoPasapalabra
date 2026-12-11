const API_BASE = '../BackEnd';

const estadoJuego = {
  rosco: [],
  indiceActual: 0,
  tiempoRestante: 180,
  aciertos: 0,
  fallos: 0,
  finalizada: false,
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

function mostrarPantalla(pantallaActiva) {
  pantallaInicio.classList.add('oculto');
  pantallaJuego.classList.add('oculto');
  pantallaFinal.classList.add('oculto');
  pantallaActiva.classList.remove('oculto');
}

function formatearTiempo(segundos) {
  const mins = Math.floor(segundos / 60);
  const segs = segundos % 60;
  return `${mins}:${String(segs).padStart(2, '0')}`;
}

function renderizarRosco() {
  contenedorRosco.querySelectorAll('.letra').forEach((nodo) => nodo.remove());

  const total = estadoJuego.rosco.length;
  const radio = contenedorRosco.offsetWidth * 0.39;

  estadoJuego.rosco.forEach((casilla, indice) => {
    const circulo = document.createElement('div');
    circulo.className = 'letra';
    circulo.textContent = casilla.letra;

    if (casilla.estado === 'acierto' || casilla.estado === 'fallo' || casilla.estado === 'pasada') {
      circulo.classList.add(casilla.estado);
    }

    if (!estadoJuego.finalizada && indice === estadoJuego.indiceActual) {
      circulo.classList.add('actual');
    }

    // Empezamos arriba (-90 grados) y repartimos en sentido horario
    const angulo = -90 + (360 / total) * indice;
    circulo.style.transform = `rotate(${angulo}deg) translate(${radio}px) rotate(${-angulo}deg)`;

    contenedorRosco.appendChild(circulo);
  });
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
    opcionesEl.appendChild(boton);
  });

  aciertosEl.textContent = estadoJuego.aciertos;
  fallosEl.textContent = estadoJuego.fallos;
  textoTiempo.textContent = formatearTiempo(estadoJuego.tiempoRestante);
}

async function iniciarPartida() {
  if (estadoJuego.bloqueado) return;
  estadoJuego.bloqueado = true;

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
    estadoJuego.finalizada = false;

    mostrarPantalla(pantallaJuego);
    renderizarRosco();
    renderizarPreguntaActual();
  } catch (error) {
    alert('Error de conexión con el servidor al iniciar la partida.');
  } finally {
    estadoJuego.bloqueado = false;
  }
}

btnEmpezar.addEventListener('click', iniciarPartida);
btnRepetir.addEventListener('click', iniciarPartida);