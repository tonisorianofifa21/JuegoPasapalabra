<?php
declare(strict_types=1);

session_start();
header('Content-Type: application/json; charset=utf-8');

function responderJson(int $codigoHttp, array $datos): void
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

//Comprobar método POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responderJson(405, [
        'ok' => false,
        'error' => 'Método no permitido. Usa POST.'
    ]);
}

//Comprobar que existe una partida activa en sesión
if (!isset($_SESSION['partida']) || !is_array($_SESSION['partida'])) {
    responderJson(409, [
        'ok' => false,
        'error' => 'No hay ninguna partida iniciada en la sesión.'
    ]);
}

//Leer datos enviados por JSON o POST normal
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

//Respuesta de prueba devolviendo el estado inicial leído de sesión
responderJson(200, [
    'ok' => true,
    'paso' => 1,
    'accionRecibida' => $accion,
    'tiempoRestante' => $tiempoRestante,
    'indiceActual' => (int) ($partida['indiceActual'] ?? 0),
    'aciertos' => (int) ($partida['aciertos'] ?? 0),
    'fallos' => (int) ($partida['fallos'] ?? 0),
    'finalizada' => (bool) ($partida['finalizada'] ?? false),
    'motivoFin' => $partida['motivoFin'] ?? null,
    'rosco' => $partida['rosco'] ?? []
]);