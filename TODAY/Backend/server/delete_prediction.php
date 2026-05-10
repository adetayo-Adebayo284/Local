<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

$basePath = __DIR__ . "/../server/";
$cronStatePath = $basePath . "cron_state/";

// ----------------------------------
// ENSURE cron_state DIRECTORY EXISTS
// ----------------------------------
if (!is_dir($cronStatePath)) {
    mkdir($cronStatePath, 0777, true);
}

// ----------------------------------
// RESET cron_state FILES (EMPTY, NOT DELETE)
// ----------------------------------
$cronStateFiles = [
    "last5.json",
    "weekmatch.json"
];

$cronStateReset = [];

foreach ($cronStateFiles as $file) {
    file_put_contents(
        $cronStatePath . $file,
        json_encode([], JSON_PRETTY_PRINT)
    );
    $cronStateReset[] = "cron_state/" . $file;
}

// ----------------------------------
// DELETE FILES IN SERVER ROOT
// ----------------------------------
$filesToDelete = [
    "weekmatch.json",
    "processor_state.json"
];

$deletedFiles = [];

foreach ($filesToDelete as $file) {
    $path = $basePath . $file;
    if (file_exists($path)) {
        unlink($path);
        $deletedFiles[] = $file;
    }
}

// ----------------------------------
// REMOVE ALL "Basketball" OBJECTS FROM matches.json
// ----------------------------------
$matchesFile = $basePath . "matches.json";
$matchesReset = false;

if (file_exists($matchesFile)) {
    $lines = preg_split('/\R/', trim(file_get_contents($matchesFile)));
    $newContent = [];

    foreach ($lines as $line) {
        $line = trim($line);
        if ($line === "") continue;

        $decoded = json_decode($line, true);

        if (json_last_error() !== JSON_ERROR_NONE) {
            continue;
        }

        // Keep everything EXCEPT Basketball
        if (!isset($decoded["Basketball"])) {
            $newContent[] = $line;
        } else {
            $matchesReset = true;
        }
    }

    file_put_contents($matchesFile, implode(PHP_EOL, $newContent));
}

// ----------------------------------
// RESPONSE
// ----------------------------------
echo json_encode([
    "message" => "Basketball prediction data fully cleared",
    "server_files_deleted" => $deletedFiles,
    "cron_state_files_reset" => $cronStateReset,
    "basketball_removed_from_matches" => $matchesReset
]);



// // WORKING PERFECT AND OKEY 

// header("Access-Control-Allow-Origin: *");
// header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
// header("Access-Control-Allow-Headers: Content-Type");
// header("Content-Type: application/json");

// $basePath = __DIR__ . "/../server/";

// $filesToDelete = [
//     "weekmatch.json",
//     "processor_state.json"
// ];

// $matchesFile = $basePath . "matches.json";

// // ----------------------------------
// // DELETE AUXILIARY FILES
// // ----------------------------------
// $deletedFiles = [];
// foreach ($filesToDelete as $file) {
//     $path = $basePath . $file;
//     if (file_exists($path)) {
//         unlink($path);
//         $deletedFiles[] = $file;
//     }
// }

// // ----------------------------------
// // REMOVE ALL "Basketball" OBJECTS FROM matches.json
// // ----------------------------------
// $matchesReset = false;
// if (file_exists($matchesFile)) {
//     $lines = preg_split('/\R/', trim(file_get_contents($matchesFile)));
//     $newContent = [];

//     foreach ($lines as $line) {
//         $line = trim($line);
//         if ($line === "") continue;

//         $decoded = json_decode($line, true);

//         if (json_last_error() !== JSON_ERROR_NONE) {
//             // skip invalid lines
//             continue;
//         }

//         // Only keep objects that do NOT have a "Basketball" key
//         if (!isset($decoded["Basketball"])) {
//             $newContent[] = $line; // keep original line
//         } else {
//             $matchesReset = true;
//         }
//     }

//     // Write back remaining lines
//     file_put_contents($matchesFile, implode(PHP_EOL, $newContent));
// }

// // ----------------------------------
// // RESPONSE
// // ----------------------------------
// echo json_encode([
//     "message" => "Basketball prediction data cleared successfully",
//     "deleted_files" => $deletedFiles,
//     "basketball_removed_from_matches" => $matchesReset
// ]);
