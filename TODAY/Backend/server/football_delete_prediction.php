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
// RESET FOOTBALL cron_state FILES
// ----------------------------------
$cronStateFiles = [
    "last5_football.json",
    "weekmatch_football.json"
];

foreach ($cronStateFiles as $file) {
    file_put_contents(
        $cronStatePath . $file,
        json_encode([], JSON_PRETTY_PRINT)
    );
}

// ----------------------------------
// DELETE AUXILIARY FILES
// ----------------------------------
$filesToDelete = [
    "processor_state_football.json",
    "weekmatch_football_processor.json"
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
// REMOVE ALL "Football" OBJECTS FROM matches.json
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

        // Keep everything EXCEPT Football
        if (!isset($decoded["Football"])) {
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
    "message" => "Football prediction data cleared successfully",
    "cron_state_reset" => $cronStateFiles,
    "deleted_files" => $deletedFiles,
    "football_removed_from_matches" => $matchesReset
]);




// // WORKING PERFECTLY AND OKAY

// header("Access-Control-Allow-Origin: *");
// header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
// header("Access-Control-Allow-Headers: Content-Type");
// header("Content-Type: application/json");

// $basePath = __DIR__ . "/../server/";

// $filesToDelete = [
//     "processor_state_football.json",
//     "weekmatch_football_processor.json"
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
// // REMOVE ALL "Football" OBJECTS FROM matches.json
// // ----------------------------------
// $matchesReset = false;

// if (file_exists($matchesFile)) {
//     $lines = preg_split('/\R/', trim(file_get_contents($matchesFile))); // ✅ fixed
//     $newContent = [];

//     foreach ($lines as $line) {
//         $line = trim($line);
//         if ($line === "") continue;

//         $decoded = json_decode($line, true);

//         if (json_last_error() !== JSON_ERROR_NONE) {
//             // skip invalid lines
//             continue;
//         }

//         // Only keep objects that do NOT have a "Football" key
//         if (!isset($decoded["Football"])) {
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
//     "message" => "Football prediction data cleared successfully",
//     "deleted_files" => $deletedFiles,
//     "football_removed_from_matches" => $matchesReset
// ]);
