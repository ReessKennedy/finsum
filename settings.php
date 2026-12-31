<?php
declare(strict_types=1);
header('Content-Type: application/json');
header('Cache-Control: no-store');
$file = __DIR__ . '/data/.report-settings.json';
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (!is_file($file)) { echo '{}'; exit; }
    $content = file_get_contents($file);
    if ($content === false || !is_array(json_decode($content, true))) { http_response_code(500); echo '{"error":"Cannot read settings"}'; exit; }
    echo $content; exit;
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); echo '{"error":"Method not allowed"}'; exit; }
$input = file_get_contents('php://input', false, null, 0, 16385);
$data = json_decode($input ?: '', true);
if (strlen($input ?: '') > 16384 || !is_array($data) || !isset($data['visibleColumns']) || !is_array($data['visibleColumns']) || count($data['visibleColumns']) > 100 || count(array_filter($data['visibleColumns'], fn($v) => !is_string($v) || strlen($v) > 100)) > 0) { http_response_code(400); echo '{"error":"Invalid settings"}'; exit; }
$settings = json_encode(['visibleColumns' => array_values($data['visibleColumns'])], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES) . "\n";
if (file_put_contents($file, $settings, LOCK_EX) === false) { http_response_code(500); echo '{"error":"Cannot write settings"}'; exit; }
echo '{"ok":true}';
