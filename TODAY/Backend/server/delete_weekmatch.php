<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

// $path = __DIR__ . "/../server/weekmatch.json";

// if (file_exists($path)) {
//     unlink($path);
//     echo json_encode(["message" => "Week matches deleted successfully"]);
// } else {
//     echo json_encode(["message" => "Week matches file not found"]);
// }
