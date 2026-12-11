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

// Respuesta temporal de comprobación para este primer commit
echo json_encode([
    'ok' => true,
    'mensaje' => 'Banco de palabras cargado correctamente',
    'totalPalabras' => count($bancoPalabras)
], JSON_UNESCAPED_UNICODE);