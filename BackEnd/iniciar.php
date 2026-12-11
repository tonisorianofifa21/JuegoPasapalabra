<?php
declare(strict_types=1);

session_start();

header('Content-Type: application/json; charset=utf-8');

$rutaJson = __DIR__ . '/palabras.json';

if (!file_exists($rutaJson)) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'error' => 'No se encuentra el archivo palabras.json'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

// Leemos el archivo y lo convertimos en un array asociativo de PHP
$contenidoJson = file_get_contents($rutaJson);
$bancoPalabras = json_decode($contenidoJson ?: '', true);

// Comprobamos que el JSON sea válido y tenga al menos 10 palabras para formar un rosco
if (!is_array($bancoPalabras) || count($bancoPalabras) < 10) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'error' => 'El JSON no es válido o tiene menos de 10 palabras'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

// Mezclamos el banco de palabras y seleccionamos hasta 10 con letras distintas
$candidatas = $bancoPalabras;
shuffle($candidatas);

$letrasUsadas = [];
$rosco = [];

foreach ($candidatas as $item) {
    if (!is_array($item)) {
        continue;
    }

    $letra = mb_strtoupper(trim((string) ($item['letra'] ?? '')), 'UTF-8');
    if ($letra === '' || isset($letrasUsadas[$letra])) {
        continue;
    }

    $opciones = isset($item['opciones']) && is_array($item['opciones'])
        ? array_values($item['opciones'])
        : [];
    shuffle($opciones);

    $letrasUsadas[$letra] = true;
    $rosco[] = [
        'id' => $item['id'] ?? null,
        'letra' => $letra,
        'tipo' => (string) ($item['tipo'] ?? ''),
        'pista' => (string) ($item['pista'] ?? ''),
        'respuestaCorrecta' => (string) ($item['respuestaCorrecta'] ?? ''),
        'opciones' => $opciones,
        'estado' => 'pendiente',
        'respuestaUsuario' => null
    ];

    if (count($rosco) === 10) {
        break;
    }
}

if (count($rosco) < 10) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'error' => 'No hay suficientes palabras con letras distintas para formar un rosco de 10 letras'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$tiempoInicio = time();
$duracionMaxima = 180;

$_SESSION['partida'] = [
    'tiempoInicio' => $tiempoInicio,
    'duracionMaxima' => $duracionMaxima,
    'indiceActual' => 0,
    'aciertos' => 0,
    'fallos' => 0,
    'finalizada' => false,
    'motivoFin' => null,
    'rosco' => $rosco
];

echo json_encode([
    'ok' => true,
    'tiempoRestante' => $duracionMaxima,
    'duracionMaxima' => $duracionMaxima,
    'indiceActual' => 0,
    'aciertos' => 0,
    'fallos' => 0,
    'finalizada' => false,
    'motivoFin' => null,
    'rosco' => $rosco
], JSON_UNESCAPED_UNICODE);