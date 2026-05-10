<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");

$input = json_decode(file_get_contents("php://input"), true);
$advertId = $input["advertId"] ?? null;

if (!$advertId) {
    echo json_encode(["ok" => false, "error" => "Missing advertId"]);
    exit;
}

// Here you can log advert clicks
$logFile = __DIR__ . "/advert_logs.txt";
file_put_contents($logFile, date("Y-m-d H:i:s") . " - Clicked advert ID: {$advertId}\n", FILE_APPEND);

echo json_encode(["ok" => true]);
