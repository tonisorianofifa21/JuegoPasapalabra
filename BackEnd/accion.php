<?php
declare(strict_types=1);

session_start();
header('Content-Type: application/json; charset=utf-8');

function responderJson(int $codigoHttp, array $datos): never
{
    http_response_code($codigoHttp);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

function calcularTiempoRestante(array $partida): int
{
    $tiempoInicio = (int) ($partida['tiempoInicio'] ?? time());
    $duracionMaxima = (int) ($partida['duracionMaxima'] ?? 180);
    $transcurrido = time() - $tiempoInicio;

    return max(0, $duracionMaxima - $transcurrido);
}

function buscarSiguienteIndiceJugable(array $rosco, int $indiceActual): ?int
{
    $total = count($rosco);
    if ($total === 0) {
        return null;
    }

    for ($paso = 1; $paso <= $total; $paso++) {
        $candidato = ($indiceActual + $paso) % $total;
        $estado = $rosco[$candidato]['estado'] ?? 'pendiente';

        if ($estado === 'pendiente' || $estado === 'pasada') {
            return $candidato;
        }
    }

    return null;
}

// 1. Comprobar método POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responderJson(405, [
        'ok' => false,
        'error' => 'Método no permitido. Usa POST.'
    ]);
}

// 2. Comprobar que existe una partida activa en sesión
if (!isset($_SESSION['partida']) || !is_array($_SESSION['partida'])) {
    responderJson(409, [
        'ok' => false,
        'error' => 'No hay ninguna partida iniciada en la sesión.'
    ]);
}

// 3. Leer datos enviados por JSON o POST normal
$cuerpoRaw = file_get_contents('php://input');
$datosEntrada = json_decode($cuerpoRaw ?: '', true);
if (!is_array($datosEntrada)) {
    $datosEntrada = $_POST;
}

$accion = isset($datosEntrada['accion']) && is_string($datosEntrada['accion'])
    ? trim($datosEntrada['accion'])
    : '';

$partida = &$_SESSION['partida'];
$tiempoRestante = calcularTiempoRestante($partida);

// Si el tiempo ya expiró o la partida ya terminó
if ($tiempoRestante <= 0 || !empty($partida['finalizada'])) {
    if ($tiempoRestante <= 0 && empty($partida['finalizada'])) {
        $partida['finalizada'] = true;
        $partida['motivoFin'] = 'tiempo';
    }

    responderJson(200, [
        'ok' => true,
        'tiempoRestante' => 0,
        'indiceActual' => (int) ($partida['indiceActual'] ?? 0),
        'aciertos' => (int) ($partida['aciertos'] ?? 0),
        'fallos' => (int) ($partida['fallos'] ?? 0),
        'finalizada' => (bool) ($partida['finalizada'] ?? true),
        'motivoFin' => $partida['motivoFin'] ?? 'tiempo',
        'rosco' => $partida['rosco'] ?? []
    ]);
}

// En este Paso 2 admitimos "pasar" (y dejaremos "responder" listo para el Paso 3)
if (!in_array($accion, ['pasar', 'responder'], true)) {
    responderJson(400, [
        'ok' => false,
        'error' => 'Acción no válida. Usa "pasar" o "responder".'
    ]);
}

$rosco = &$partida['rosco'];
$indiceActual = (int) ($partida['indiceActual'] ?? 0);

if (!isset($rosco[$indiceActual])) {
    responderJson(500, [
        'ok' => false,
        'error' => 'El índice actual de la partida no es válido.'
    ]);
}

if ($accion === 'pasar') {
    $estadoActual = $rosco[$indiceActual]['estado'] ?? 'pendiente';

    if (in_array($estadoActual, ['acierto', 'fallo'], true)) {
        responderJson(409, [
            'ok' => false,
            'error' => 'Esta letra ya está resuelta y no se puede pasar.'
        ]);
    }

    $rosco[$indiceActual]['estado'] = 'pasada';
    $rosco[$indiceActual]['respuestaUsuario'] = null;

    // Comprobar de nuevo si el tiempo se agotó durante la petición
    $tiempoRestante = calcularTiempoRestante($partida);
    if ($tiempoRestante <= 0) {
        $partida['finalizada'] = true;
        $partida['motivoFin'] = 'tiempo';
    } else {
        $siguienteIndice = buscarSiguienteIndiceJugable($rosco, $indiceActual);
        if ($siguienteIndice === null) {
            $partida['finalizada'] = true;
            $partida['motivoFin'] = 'completado';
        } else {
            $partida['indiceActual'] = $siguienteIndice;
        }
    }
}

responderJson(200, [
    'ok' => true,
    'paso' => 2,
    'accionRecibida' => $accion,
    'tiempoRestante' => $tiempoRestante,
    'indiceActual' => (int) $partida['indiceActual'],
    'aciertos' => (int) $partida['aciertos'],
    'fallos' => (int) $partida['fallos'],
    'finalizada' => (bool) $partida['finalizada'],
    'motivoFin' => $partida['motivoFin'],
    'rosco' => $rosco
]);