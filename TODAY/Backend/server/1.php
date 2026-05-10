<?php

ini_set('display_errors', 1);
error_reporting(E_ALL);

$tsdbApiKey = "893077";
$leagueIdTSDB = "4328"; // EPL

$tsdbUrl = "https://www.thesportsdb.com/api/v1/json/$tsdbApiKey/eventsnextleague.php?id=$leagueIdTSDB";

$ch = curl_init($tsdbUrl);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$response = curl_exec($ch);
curl_close($ch);

$data = json_decode($response, true);

echo "<pre>";
print_r($data);
echo "</pre>";


// header("Content-Type: application/json; charset=utf-8");

// // ==========================================
// // GET LAST 10 MATCH RESULTS (TEAM-AWARE, FOOTBALL)
// // USING searchevents.php
// // ==========================================
// function getLast10Results($teamName, $apiKey, $seasons = []) {
//     $allMatches = [];
//     $seenKeys = [];

//     // 1️⃣ Search recent matches (default search)
//     $urls = ["https://www.thesportsdb.com/api/v1/json/$apiKey/searchevents.php?e=" . urlencode($teamName)];

//     // 2️⃣ Search by seasons
//     foreach ($seasons as $season) {
//         $urls[] = "https://www.thesportsdb.com/api/v1/json/$apiKey/searchevents.php?e=" . urlencode($teamName) . "&s=$season";
//     }

//     // 3️⃣ Optional: search by date or league combinations could be added here

//     foreach ($urls as $url) {
//         $data = @file_get_contents($url);
//         if (!$data) continue;
//         $json = json_decode($data, true);
//         if (empty($json['event'])) continue;

//         foreach ($json['event'] as $match) {
//             $key = $match['idEvent'] ?? md5(($match['dateEvent'] ?? '') . ($match['strHomeTeam'] ?? '') . ($match['strAwayTeam'] ?? ''));
//             if (isset($seenKeys[$key])) continue;

//             $homeScore = isset($match['intHomeScore']) ? (int)$match['intHomeScore'] : null;
//             $awayScore = isset($match['intAwayScore']) ? (int)$match['intAwayScore'] : null;

//             // skip matches without a result
//             if ($homeScore === null || $awayScore === null) continue;

//             $isHome = ($match['strHomeTeam'] === $teamName);

//             if ($homeScore === $awayScore) $result = 'D';
//             elseif (($isHome && $homeScore > $awayScore) || (!$isHome && $awayScore > $homeScore)) $result = 'W';
//             else $result = 'L';

//             $allMatches[] = [
//                 "date" => $match['dateEvent'] ?? null,
//                 "opponent" => $isHome ? ($match['strAwayTeam'] ?? 'Unknown') : ($match['strHomeTeam'] ?? 'Unknown'),
//                 "venue" => $isHome ? "HOME" : "AWAY",
//                 "score" => "$homeScore-$awayScore",
//                 "result" => $result
//             ];
//             $seenKeys[$key] = true;
//         }
//     }

//     // Sort by date descending
//     usort($allMatches, fn($a, $b) => strtotime($b['date'] ?? '1970-01-01') - strtotime($a['date'] ?? '1970-01-01'));

//     // Take last 10 matches
//     $last10 = array_slice($allMatches, 0, 10);

//     // Compute summary
//     $wins = count(array_filter($last10, fn($m) => $m['result'] === 'W'));
//     $draws = count(array_filter($last10, fn($m) => $m['result'] === 'D'));
//     $losses = count(array_filter($last10, fn($m) => $m['result'] === 'L'));

//     return [
//         "matches" => $last10,
//         "summary" => [
//             "played" => count($last10),
//             "wins" => $wins,
//             "draws" => $draws,
//             "losses" => $losses,
//             "form" => implode('', array_column($last10, 'result'))
//         ]
//     ];
// }

// // ================================
// // EXAMPLE USAGE
// // ================================
// $homeTeamName = "Arsenal";
// $awayTeamName = "Chelsea";
// $apiKey = "893077"; // replace with your actual key
// $seasons = ["2025-2026","2024-2025","2023-2024","2022-2023","2021-2022"]; // optional

// $home_last_10_results = getLast10Results($homeTeamName, $apiKey, $seasons);
// $away_last_10_results = getLast10Results($awayTeamName, $apiKey, $seasons);

// echo json_encode([
//     "home_team" => [
//         "team_name" => $homeTeamName,
//         "last_10_results" => $home_last_10_results
//     ],
//     "away_team" => [
//         "team_name" => $awayTeamName,
//         "last_10_results" => $away_last_10_results
//     ]
// ], JSON_PRETTY_PRINT);


// // // ========================================== 
// // // IMPROVED: GET LAST 10 MATCH RESULTS (TEAM-AWARE + H2H ACROSS SEASONS)
// // // ==========================================



// header('Content-Type: application/json; charset=utf-8');

// $homeTeamName = "Feyenoord"; // passed as parameter no hardcode dynamically
// $awayTeamName = "Heracles Almelo"; // passed as parameter no hardcode dynamically
// $apiKey = "893077"; // TheSportsDB paid key

// $seasons = ["2025-2026","2024-2025","2023-2024","2022-2023","2021-2022","2020-2021","2019-2020","2018-2019"]; // Recent seasons to check leave it as it is

// // -----------------------------
// // Fetch H2H matches using searchevents.php
// // -----------------------------
// function fetchH2HMatches($homeName, $awayName, $apiKey, $seasons){
//     $allMatches = [];
//     $seenKeys = [];

//     // Search combinations: Home vs Away and Away vs Home
//     $pairs = [
//         [$homeName, $awayName],
//         [$awayName, $homeName]
//     ];

//     foreach($pairs as $pair){
//         $h = $pair[0];
//         $a = $pair[1];

//         // 1️⃣ General search without season
//         $urls = ["https://www.thesportsdb.com/api/v1/json/$apiKey/searchevents.php?e=" . urlencode("$h vs $a")];

//         // 2️⃣ Search by season
//         foreach($seasons as $season){
//             $urls[] = "https://www.thesportsdb.com/api/v1/json/$apiKey/searchevents.php?e=" . urlencode("$h vs $a") . "&s=$season";
//         }

//         foreach($urls as $url){
//             $data = @file_get_contents($url);
//             if(!$data) continue;
//             $json = json_decode($data, true);
//             if(empty($json['event'])) continue;

//             foreach($json['event'] as $e){
//                 $key = $e['idEvent'] ?? md5(($e['dateEvent']??'').($e['strHomeTeam']??'').($e['strAwayTeam']??''));
//                 if(isset($seenKeys[$key])) continue;

//                 $allMatches[] = [
//                     "date" => $e['dateEvent'] ?? null,
//                     "home_team" => $e['strHomeTeam'] ?? null,
//                     "away_team" => $e['strAwayTeam'] ?? null,
//                     "home_score" => $e['intHomeScore'] ?? null,
//                     "away_score" => $e['intAwayScore'] ?? null,
//                     "league" => $e['strLeague'] ?? null,
//                     "season" => $e['strSeason'] ?? null
//                 ];
//                 $seenKeys[$key] = true;
//             }
//         }
//     }

//     // Sort by date descending
//     usort($allMatches, fn($a,$b)=> strtotime($b['date']??'1970-01-01') - strtotime($a['date']??'1970-01-01'));
//     return array_slice($allMatches, 0, 10);
// }

// // -----------------------------
// // Compute last 10 H2H
// // -----------------------------
// $h2hResults = fetchH2HMatches($homeTeamName, $awayTeamName, $apiKey, $seasons);

// // -----------------------------
// // Output
// // -----------------------------
// echo json_encode([
//     "home_team_name" => $homeTeamName,
//     "away_team_name" => $awayTeamName,
//     "last_10_h2h_results" => $h2hResults
// ], JSON_PRETTY_PRINT);

