<?php

// --------------------------------
// FULL EDGE BASKETBALL
// --------------------------------
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

set_time_limit(0);
ignore_user_abort(true);

ini_set('display_errors', 0);
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/cron_error.log');
error_reporting(E_ALL);

include_once 'GETAIPREDICT.PHP';

header('Content-Type: application/json; charset=utf-8');

// ================================
// CONFIG
// ================================
$sportKey = "Basketball";
$tsdbApiKey = "893077";
$apiBase = "https://www.thesportsdb.com/api/v1/json/$tsdbApiKey/";
$srApiKey = 'bUAWYgInyh1gBESvHYrU56dd9XlF9tVIsqwsInrq';
$srBase   = "https://api.sportradar.com/nba/trial/v8/en";

$processedFile       = 'weekmatch.json';
$stateFile           = 'processor_state.json';
$seasonCacheFile     = 'season_cache.json';
$weeklyMatchesFile   = 'weekmatch_basketball.json';
$batchSize           = 5;

// ================================
// SHUTDOWN CLEANUP
// ================================
register_shutdown_function(function () {
    $error = error_get_last();
    if ($error && in_array($error['type'], [E_ERROR, E_CORE_ERROR, E_COMPILE_ERROR, E_PARSE])) {
        file_put_contents(__DIR__ . '/season_cache.json', json_encode([], JSON_PRETTY_PRINT));
    }
});

// ================================
// HELPERS
// ================================
function fetchUrlWithRetry($url, $tries = 3, $sleep = 2) {
    for ($i = 0; $i < $tries; $i++) {
        $res = @file_get_contents($url);
        if ($res !== false) return json_decode($res, true);
        sleep($sleep);
    }
    return null;
}

function mapStatus($s, $d) {
    return [
        "NS" => "Not Started",
        "FT" => "Finished",
        "Q1" => "1st Quarter",
        "Q2" => "2nd Quarter",
        "Q3" => "3rd Quarter",
        "Q4" => "4th Quarter",
        "HT" => "Half Time",
        "OT" => "Overtime",
        
        // Upcoming
        "NS"        => "Not Started",
        "TBA"       => "Upcoming",
        "SCHEDULED"=> "Scheduled",

        // Basketball live states
        "Q1" => "1st Quarter",
        "Q2" => "2nd Quarter",
        "HT" => "Half Time",
        "Q3" => "3rd Quarter",
        "Q4" => "4th Quarter",
        "OT" => "Overtime",

        // Finished
        "FT"        => "Finished",
        "AOT"       => "Finished",
        "FINISHED"  => "Finished",

        // Postponed / Cancelled
        "PST" => "Postponed",
        "CANC"=> "Cancelled",
        "SUSP"=> "Suspended"
    ][strtoupper($s)] ?? $d;
}



function getSportradarPlayersAndInjuries($srBase, $key) {
    $data = fetchUrlWithRetry("$srBase/league/injuries.json?api_key=$key");
    $out = [];

    foreach ($data['teams'] ?? [] as $t) {
        foreach ($t['players'] ?? [] as $p) {
            $out[strtolower($p['full_name'])] = [
                "injury_status" => $p['injuries'][0]['status'] ?? "Healthy",
                "injury_desc" => $p['injuries'][0]['desc'] ?? null
            ];
        }
    }
    return $out;
}

function getLast10Results($teamId, $events) {
    $out = [];
    foreach ($events as $e) {
        if ($e['idHomeTeam'] == $teamId || $e['idAwayTeam'] == $teamId) {
            if ($e['intHomeScore'] === null || $e['intAwayScore'] === null) continue;

            $home = $e['idHomeTeam'] == $teamId;
            $ts = $home ? $e['intHomeScore'] : $e['intAwayScore'];
            $os = $home ? $e['intAwayScore'] : $e['intHomeScore'];

            $out[] = [
                "date" => $e['dateEvent'],
                "opponent" => $home ? $e['strAwayTeam'] : $e['strHomeTeam'],
                "venue" => $home ? "Home" : "Away",
                "team_score" => $ts,
                "opp_score" => $os,
                "result" => $ts > $os ? "W" : ($ts < $os ? "L" : "D")
            ];
        }
    }
    usort($out, fn($a, $b) => strtotime($b['date']) - strtotime($a['date']));
    return array_slice($out, 0, 10);
}

function getTeamStats($id, $events) {
    $s = $c = $g = $hw = $hg = $aw = $ag = 0;

    foreach ($events as $e) {
        if ($e['intHomeScore'] === null || $e['intAwayScore'] === null) continue;

        if ($e['idHomeTeam'] == $id) {
            $g++; $hg++;
            $s += $e['intHomeScore'];
            $c += $e['intAwayScore'];
            if ($e['intHomeScore'] > $e['intAwayScore']) $hw++;
        }

        if ($e['idAwayTeam'] == $id) {
            $g++; $ag++;
            $s += $e['intAwayScore'];
            $c += $e['intHomeScore'];
            if ($e['intAwayScore'] > $e['intHomeScore']) $aw++;
        }
    }

    return [
        "points_scored_avg" => $g ? round($s / $g, 2) : 0,
        "points_conceded_avg" => $g ? round($c / $g, 2) : 0,
        "home_win_rate" => $hg ? round(($hw / $hg) * 100, 2) : 0,
        "away_win_rate" => $ag ? round(($aw / $ag) * 100, 2) : 0
    ];
}

function getLast10H2HResultsWithDate($homeId, $awayId, $events) {
    $out = [];
    foreach ($events as $e) {
        if (
            ($e['idHomeTeam'] == $homeId && $e['idAwayTeam'] == $awayId) ||
            ($e['idHomeTeam'] == $awayId && $e['idAwayTeam'] == $homeId)
        ) {
            $out[] = [
                "date" => $e['dateEvent'],
                "home_team" => $e['strHomeTeam'],
                "away_team" => $e['strAwayTeam'],
                "home_score" => $e['intHomeScore'],
                "away_score" => $e['intAwayScore']
            ];
        }
    }
    usort($out, fn($a, $b) => strtotime($b['date']) - strtotime($a['date']));
    return array_slice($out, 0, 10);
}

function getTeamPlayers($teamId, $apiBase, $inj) {
    $data = fetchUrlWithRetry("{$apiBase}lookup_all_players.php?id=$teamId");
    $out = [];

    foreach ($data['player'] ?? [] as $p) {
        $key = strtolower($p['strPlayer']);
        $out[] = [
            "name" => $p['strPlayer'],
            "position" => $p['strPosition'],
            "injury_status" => $inj[$key]['injury_status'] ?? "Healthy",
            "injury_desc" => $inj[$key]['injury_desc'] ?? null
        ];
    }
    return $out;
}

function getRecentForm($id, $events) {
    $r = array_slice(getLast10Results($id, $events), 0, 5);
    return [
        "last_5_matches" => array_column($r, 'result'),
        "goals_scored" => array_column($r, 'team_score'),
        "goals_conceded" => array_column($r, 'opp_score')
    ];
}

function getHomeAwayStats($id, $events) {
    $w = $d = $l = $s = $c = 0;
    foreach ($events as $e) {
        if ($e['idHomeTeam'] == $id && $e['intHomeScore'] !== null) {
            $s += $e['intHomeScore'];
            $c += $e['intAwayScore'];
            if ($e['intHomeScore'] > $e['intAwayScore']) $w++;
            elseif ($e['intHomeScore'] == $e['intAwayScore']) $d++;
            else $l++;
        }
    }
    $g = $w + $d + $l;
    return [
        "home_wins" => $w,
        "home_draws" => $d,
        "home_losses" => $l,
        "home_goals_scored_avg" => $g ? round($s / $g, 2) : 0,
        "home_goals_conceded_avg" => $g ? round($c / $g, 2) : 0
    ];
}

// ================================
// LOAD WEEKLY MATCHES
// ================================
$today = date('Y-m-d');
$refreshWeekly = false;

if (!file_exists($weeklyMatchesFile) || empty(file_get_contents($weeklyMatchesFile))) {
    $refreshWeekly = true;
} else {
    $weeklyMatchesData = json_decode(file_get_contents($weeklyMatchesFile), true);
    $allMatches = $weeklyMatchesData['Basketball'] ?? [];
    $hasToday = false;

    foreach ($allMatches as $m) {
        if (substr($m['date'], 0, 10) === $today) {
            $hasToday = true;
            break;
        }
    }

    if (!$allMatches || !$hasToday) $refreshWeekly = true;
}

if ($refreshWeekly) {
    include 'weekmatch.php';
    $weeklyMatchesData = json_decode(file_get_contents($weeklyMatchesFile), true);
}

$allMatches = $weeklyMatchesData['Basketball'] ?? [];
if (!$allMatches) {
    echo json_encode(["message" => "No weekly basketball matches found"]);
    exit;
}

// ================================
// LOAD STATE & DATA (WEEK-AWARE)
// ================================
$now = new DateTime();
$currentWeekSignature = (clone $now)
    ->modify('sunday this week')
    ->format('Y-m-d');

// -----------------------------
// Load state (SAFE + HARDENED)
// -----------------------------
$state = [];

if (file_exists($stateFile)) {

    $fp = fopen($stateFile, 'r');
    if ($fp) {
        // Prevent reading while another process is writing
        flock($fp, LOCK_SH);

        $raw = stream_get_contents($fp);

        flock($fp, LOCK_UN);
        fclose($fp);

        if ($raw !== false && trim($raw) !== '') {
            $decoded = json_decode($raw, true);

            if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                $state = $decoded;
            }
        }
    }
}

// Absolute safety net
if (!isset($state['processed_ids']) || !is_array($state['processed_ids'])) {
    $state = [
        'week_signature' => null,
        'processed_ids'  => []
    ];
}


// Detect new week
$storedWeekSignature = $state['week_signature'] ?? null;

if ($storedWeekSignature !== $currentWeekSignature) {

    // 🔥 NEW WEEK → RESET EVERYTHING
    $state = [
        'week_signature' => $currentWeekSignature,
        'processed_ids'  => []
    ];

    $processedData = [];

    file_put_contents($stateFile, json_encode($state, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
    file_put_contents($processedFile, ""); // clear processed file for JSONL

} else {

    // Same week → normal load
    $processedData = [];
    if (file_exists($processedFile)) {
        // JSONL: read line by line
        $lines = file($processedFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
        foreach ($lines as $line) {
            $decoded = json_decode($line, true);
            if ($decoded) $processedData[] = $decoded;
        }
    }
}

// ================================
// PROCESS MATCHES (TEMP ONLY, NO COMMIT)
// ================================
$injuries = getSportradarPlayersAndInjuries($srBase, $srApiKey);

$processedCount = count($processedData);
$nextBatch = array_slice($allMatches, $processedCount, $batchSize);
$totalMatches = count($allMatches);

$processedBatch      = [];
$tempProcessedData   = [];
$tempProcessedIds    = [];
$missingDataPerBatch = [];

foreach ($nextBatch as $m) {
    if (empty($m['eventID']) || in_array($m['eventID'], $state['processed_ids'])) continue;

    $events = [];
    $seasons = ["2025-2026","2024-2025","2023-2024","2022-2023","2021-2022","2020-2021"];
    foreach ($seasons as $s) {
        $seasonEvents = fetchUrlWithRetry("{$apiBase}eventsseason.php?id={$m['leagueId']}&s=$s")['events'] ?? [];
        $events = array_merge($events, $seasonEvents);
    }

    // ================================
    // FULL MATCH DATA (ALL STATS & PLAYERS)
    // ================================
    $matchData = [
        "processed_signature" => uniqid("match_", true),
        "league" => "Basketball",
        "match_fixture" => [
            "date" => $m['date'],
            "home_team" => $m['home']['team'] ?? "Unknown",
            "away_team" => $m['away']['team'] ?? "Unknown",
            "league_name" => $m['league'] ?? "Unknown",
            "league_id" => $m['leagueId'] ?? null,
            "season" => $m['season'] ?? "Unknown",
            "status" => mapStatus($m['status'] ?? "NS", $m['status'] ?? "NS"),
            "venue" => [
                "name" => $m['venue'] ?? "Unknown",
                "home_team_advantage" => true,
                "court_type" => "indoor",
                "court_type_source" => "inferred_from_sport"
            ],
            "home_last_10_results" => getLast10Results($m['home']['homeTeamId'] ?? 0, $events),
            "away_last_10_results" => getLast10Results($m['away']['awayTeamId'] ?? 0, $events),
            "home_points_scored_avg" => getTeamStats($m['home']['homeTeamId'] ?? 0, $events)['points_scored_avg'],
            "home_points_conceded_avg" => getTeamStats($m['home']['homeTeamId'] ?? 0, $events)['points_conceded_avg'],
            "away_points_scored_avg" => getTeamStats($m['away']['awayTeamId'] ?? 0, $events)['points_scored_avg'],
            "away_points_conceded_avg" => getTeamStats($m['away']['awayTeamId'] ?? 0, $events)['points_conceded_avg'],
            "home_home_win_rate" => getTeamStats($m['home']['homeTeamId'] ?? 0, $events)['home_win_rate'],
            "away_away_win_rate" => getTeamStats($m['away']['awayTeamId'] ?? 0, $events)['away_win_rate'],
            "last_10_h2h_results" => getLast10H2HResultsWithDate(
                $m['home']['homeTeamId'] ?? 0,
                $m['away']['awayTeamId'] ?? 0,
                $events
            ),
            "home_team_players" => getTeamPlayers($m['home']['homeTeamId'] ?? 0, $apiBase, $injuries),
            "away_team_players" => getTeamPlayers($m['away']['awayTeamId'] ?? 0, $apiBase, $injuries),
            "home_recent_form" => getRecentForm($m['home']['homeTeamId'] ?? 0, $events),
            "away_recent_form" => getRecentForm($m['away']['awayTeamId'] ?? 0, $events),
            "home_home_away_stats" => getHomeAwayStats($m['home']['homeTeamId'] ?? 0, $events),
            "away_home_away_stats" => getHomeAwayStats($m['away']['awayTeamId'] ?? 0, $events)
        ]
    ];

    // ================================
    // COLLECT MISSING DATA (FOR UI)
    // ================================
    $missingDataPerBatch[$matchData['processed_signature']] = [
        "id" => $m['id'] ?? "",
        "leagueID" => $m['leagueId'] ?? "",
        "leagueLogo" => $m['leagueLogo'] ?? "",
        "date" => $m['date'] ?? "",
        "stadium" => $m['venue'] ?? "",
        "home" => [
            "team" => $m['home']['team'] ?? "",
            "logo" => $m['home']['logo'] ?? "",
            "teamId" => $m['home']['homeTeamId'] ?? "",
            "player" => ["name" => $m['home']['player']['name'] ?? ""]
        ],
        "away" => [
            "team" => $m['away']['team'] ?? "",
            "logo" => $m['away']['logo'] ?? "",
            "teamId" => $m['away']['awayTeamId'] ?? "",
            "player" => ["name" => $m['away']['player']['name'] ?? ""]
        ],
        "score" => [
            "home" => $m['score']['home'] ?? "",
            "away" => $m['score']['away'] ?? ""
        ]
    ];

    // 🔴 TEMP ONLY (WAIT FOR AI)
    $processedBatch[]     = $matchData;
    $tempProcessedData[]  = $matchData;
    $tempProcessedIds[]   = $m['eventID'];
}

// ================================
// AI PREDICTION
// ================================
file_put_contents("A.json", json_encode($processedBatch, JSON_PRETTY_PRINT));
$aiPredictions = runAIPrediction($sportKey, $processedBatch, $missingDataPerBatch);

// ================================
// COMMIT ONLY IF AI SUCCEEDS
// ================================
if (!empty($aiPredictions)) {
    $processedData = array_merge($processedData, $tempProcessedData);
    $state['processed_ids'] = array_merge($state['processed_ids'], $tempProcessedIds);

    // Append each match as a single line (JSONL)
    foreach ($tempProcessedData as $match) {
        $jsonLine = json_encode($match, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        file_put_contents($processedFile, $jsonLine . PHP_EOL, FILE_APPEND | LOCK_EX);
    }

    // Save state normally
    file_put_contents($stateFile, json_encode($state, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
}

// ================================
// RESPONSE
// ================================
echo json_encode([
    "message" => empty($aiPredictions)
        ? "AI returned empty results — batch not committed"
        : "Batch processed successfully with AI predictions",
    "batch_size" => count($processedBatch),
    "total_matches" => $totalMatches,
    "processed_so_far" => empty($aiPredictions)
        ? $processedCount
        : count($processedData),
    // "ai_predictions" => $aiPredictions,
], JSON_PRETTY_PRINT);

exit(0);





// // --------------------------------
// // FULL EDGE BASKETBALL WORKING BUT THE COUNT INCREMENT EVENT FAILED
// // --------------------------------

// set_time_limit(0);
// include_once 'GETAIPREDICT.PHP';

// header('Content-Type: application/json; charset=utf-8');

// // ================================
// // CONFIG
// // ================================
// $sportKey = "Basketball";
// $tsdbApiKey = "893077";
// $apiBase = "https://www.thesportsdb.com/api/v1/json/$tsdbApiKey/";
// $srApiKey = 'bUAWYgInyh1gBESvHYrU56dd9XlF9tVIsqwsInrq';
// $srBase   = "https://api.sportradar.com/nba/trial/v8/en";

// $processedFile       = 'weekmatch.json';
// $stateFile           = 'processor_state.json';
// $seasonCacheFile     = 'season_cache.json';
// $weeklyMatchesFile   = 'weekmatch_basketball.json';
// $batchSize           = 10;

// $missingDataPerBatch = [];


// // Clear season_cache.json on fatal errors
// register_shutdown_function(function() {
//     $error = error_get_last();
//     $seasonCacheFile = __DIR__ . '/season_cache.json'; // adjust path if needed

//     if ($error && in_array($error['type'], [E_ERROR, E_CORE_ERROR, E_COMPILE_ERROR, E_PARSE])) {
//         // Empty the file
//         file_put_contents($seasonCacheFile, json_encode([], JSON_PRETTY_PRINT));
//     }
// });


// // ================================
// // HELPERS
// // ================================
// function fetchUrlWithRetry($url, $tries = 3, $sleep = 2) {
//     for ($i = 0; $i < $tries; $i++) {
//         $res = @file_get_contents($url);
//         if ($res !== false) {
//             return json_decode($res, true);
//         }
//         sleep($sleep);
//     }
//     return null;
// }

// function mapStatus($s, $d) {
//     return [
//         "NS" => "Not Started",
//         "FT" => "Finished",
//         "Q1" => "1st Quarter",
//         "Q2" => "2nd Quarter",
//         "Q3" => "3rd Quarter",
//         "Q4" => "4th Quarter",
//         "HT" => "Half Time",
//         "OT" => "Overtime"
//     ][strtoupper($s)] ?? $d;
// }

// // ================================
// // LOAD WEEKLY MATCHES
// // ================================
// $today = date('Y-m-d');
// $refreshWeekly = false;

// if (!file_exists($weeklyMatchesFile) || empty(file_get_contents($weeklyMatchesFile))) {
//     $refreshWeekly = true;
// } else {
//     $weeklyMatchesData = json_decode(file_get_contents($weeklyMatchesFile), true);
//     $allMatches = $weeklyMatchesData['Basketball'] ?? [];
//     $hasToday = false;

//     foreach ($allMatches as $m) {
//         if (substr($m['date'], 0, 10) === $today) {
//             $hasToday = true;
//             break;
//         }
//     }

//     if (!$allMatches || !$hasToday) {
//         $refreshWeekly = true;
//     }
// }

// if ($refreshWeekly) {
//     if (!file_exists('weekmatch.php')) {
//         echo json_encode(["message" => "weekmatch.php missing"]);
//         exit;
//     }
//     include 'weekmatch.php';
//     $weeklyMatchesData = json_decode(file_get_contents($weeklyMatchesFile), true);
// }

// $allMatches = $weeklyMatchesData['Basketball'] ?? [];
// $allMatches4MissDataKey = $allMatches;

// if (!$allMatches) {
//     echo json_encode(["message" => "No weekly basketball matches found"]);
//     exit;
// }

// // ================================
// // LOAD STATE & CACHE
// // ================================
// $state = file_exists($stateFile)
//     ? json_decode(file_get_contents($stateFile), true)
//     : ['processed_ids' => []];

// $seasonCache = file_exists($seasonCacheFile)
//     ? json_decode(file_get_contents($seasonCacheFile), true)
//     : [];

// $processedData = file_exists($processedFile)
//     ? json_decode(file_get_contents($processedFile), true)
//     : [];

// if (!is_array($processedData)) $processedData = [];

// // ================================
// // STAT FUNCTIONS
// // ================================
// function getSeasonEventsCached($leagueId, $season, $apiBase) {
//     global $seasonCache, $seasonCacheFile;

//     $key = "$leagueId-$season";
//     if (!isset($seasonCache[$key])) {
//         $data = fetchUrlWithRetry("{$apiBase}eventsseason.php?id=$leagueId&s=$season");
//         $seasonCache[$key] = $data['events'] ?? [];
//         file_put_contents($seasonCacheFile, json_encode($seasonCache, JSON_PRETTY_PRINT));
//     }
//     return $seasonCache[$key];
// }

// function getLast10Results($teamId, $events) {
//     $out = [];
//     foreach ($events as $e) {
//         if ($e['idHomeTeam'] == $teamId || $e['idAwayTeam'] == $teamId) {
//             if ($e['intHomeScore'] === null || $e['intAwayScore'] === null) continue;

//             $home = $e['idHomeTeam'] == $teamId;
//             $ts = $home ? $e['intHomeScore'] : $e['intAwayScore'];
//             $os = $home ? $e['intAwayScore'] : $e['intHomeScore'];

//             $out[] = [
//                 "date" => $e['dateEvent'],
//                 "opponent" => $home ? $e['strAwayTeam'] : $e['strHomeTeam'],
//                 "venue" => $home ? "Home" : "Away",
//                 "team_score" => $ts,
//                 "opp_score" => $os,
//                 "result" => $ts > $os ? "W" : ($ts < $os ? "L" : "D")
//             ];
//         }
//     }
//     usort($out, fn($a, $b) => strtotime($b['date']) - strtotime($a['date']));
//     return array_slice($out, 0, 10);
// }

// function getTeamStats($id, $events) {
//     $s = $c = $g = $hw = $hg = $aw = $ag = 0;

//     foreach ($events as $e) {
//         if ($e['intHomeScore'] === null || $e['intAwayScore'] === null) continue;

//         if ($e['idHomeTeam'] == $id) {
//             $g++; $hg++;
//             $s += $e['intHomeScore'];
//             $c += $e['intAwayScore'];
//             if ($e['intHomeScore'] > $e['intAwayScore']) $hw++;
//         }

//         if ($e['idAwayTeam'] == $id) {
//             $g++; $ag++;
//             $s += $e['intAwayScore'];
//             $c += $e['intHomeScore'];
//             if ($e['intAwayScore'] > $e['intHomeScore']) $aw++;
//         }
//     }

//     return [
//         "points_scored_avg" => $g ? round($s / $g, 2) : 0,
//         "points_conceded_avg" => $g ? round($c / $g, 2) : 0,
//         "home_win_rate" => $hg ? round(($hw / $hg) * 100, 2) : 0,
//         "away_win_rate" => $ag ? round(($aw / $ag) * 100, 2) : 0
//     ];
// }

// function getLast10H2HResultsWithDate($homeId, $awayId, $events) {
//     $out = [];
//     foreach ($events as $e) {
//         if (
//             ($e['idHomeTeam'] == $homeId && $e['idAwayTeam'] == $awayId) ||
//             ($e['idHomeTeam'] == $awayId && $e['idAwayTeam'] == $homeId)
//         ) {
//             $out[] = [
//                 "date" => $e['dateEvent'],
//                 "home_team" => $e['strHomeTeam'],
//                 "away_team" => $e['strAwayTeam'],
//                 "home_score" => $e['intHomeScore'],
//                 "away_score" => $e['intAwayScore']
//             ];
//         }
//     }
//     usort($out, fn($a, $b) => strtotime($b['date']) - strtotime($a['date']));
//     return array_slice($out, 0, 10);
// }

// function getSportradarPlayersAndInjuries($srBase, $key) {
//     $data = fetchUrlWithRetry("$srBase/league/injuries.json?api_key=$key");
//     $out = [];

//     foreach ($data['teams'] ?? [] as $t) {
//         foreach ($t['players'] ?? [] as $p) {
//             $out[strtolower($p['full_name'])] = [
//                 "injury_status" => $p['injuries'][0]['status'] ?? "Healthy",
//                 "injury_desc" => $p['injuries'][0]['desc'] ?? null
//             ];
//         }
//     }
//     return $out;
// }

// function getTeamPlayers($teamId, $apiBase, $inj) {
//     $data = fetchUrlWithRetry("{$apiBase}lookup_all_players.php?id=$teamId");
//     $out = [];

//     foreach ($data['player'] ?? [] as $p) {
//         $key = strtolower($p['strPlayer']);
//         $out[] = [
//             "name" => $p['strPlayer'],
//             "position" => $p['strPosition'],
//             "injury_status" => $inj[$key]['injury_status'] ?? "Healthy",
//             "injury_desc" => $inj[$key]['injury_desc'] ?? null
//         ];
//     }
//     return $out;
// }

// function getRecentForm($id, $events) {
//     $r = array_slice(getLast10Results($id, $events), 0, 5);
//     return [
//         "last_5_matches" => array_column($r, 'result'),
//         "goals_scored" => array_column($r, 'team_score'),
//         "goals_conceded" => array_column($r, 'opp_score')
//     ];
// }

// function getHomeAwayStats($id, $events) {
//     $w = $d = $l = $s = $c = 0;
//     foreach ($events as $e) {
//         if ($e['idHomeTeam'] == $id && $e['intHomeScore'] !== null) {
//             $s += $e['intHomeScore'];
//             $c += $e['intAwayScore'];
//             if ($e['intHomeScore'] > $e['intAwayScore']) $w++;
//             elseif ($e['intHomeScore'] == $e['intAwayScore']) $d++;
//             else $l++;
//         }
//     }
//     $g = $w + $d + $l;
//     return [
//         "home_wins" => $w,
//         "home_draws" => $d,
//         "home_losses" => $l,
//         "home_goals_scored_avg" => $g ? round($s / $g, 2) : 0,
//         "home_goals_conceded_avg" => $g ? round($c / $g, 2) : 0
//     ];
// }

// // ================================
// // PROCESS MATCHES
// // ================================
// $injuries = getSportradarPlayersAndInjuries($srBase, $srApiKey);

// $processedCount = count($processedData);
// $nextBatch = array_slice($allMatches, $processedCount, $batchSize);
// $totalMatches = count($allMatches);

// $processedBatch = [];

// foreach ($nextBatch as $m) {
//     if (empty($m['eventID']) || in_array($m['eventID'], $state['processed_ids'])) continue;

//     $events = [];
//     $seasons = ["2025-2026","2024-2025","2023-2024","2022-2023","2021-2022","2020-2021"];

//     foreach ($seasons as $s) {
//         $seasonEvents = ($s == ($m['season'] ?? $s))
//             ? fetchUrlWithRetry("{$apiBase}eventsseason.php?id={$m['leagueId']}&s=$s")['events'] ?? []
//             : getSeasonEventsCached($m['leagueId'], $s, $apiBase);

//         $events = array_merge($events, $seasonEvents);
//     }

//     $matchData = [
//         "processed_signature" => uniqid("match_", true),
//         "league" => "Basketball",
//         "match_fixture" => [
//             "date" => $m['date'],
//             "home_team" => $m['home']['team'] ?? "Unknown",
//             "away_team" => $m['away']['team'] ?? "Unknown",
//             "league_name" => $m['league'] ?? "Unknown",
//             "league_id" => $m['leagueId'] ?? null,
//             "season" => $m['season'] ?? "Unknown",
//             "status" => mapStatus($m['status'] ?? "NS", $m['status'] ?? "NS"),
//             "venue" => [
//                 "name" => $m['venue'] ?? "Unknown",
//                 "home_team_advantage" => true,
//                 "court_type" => "indoor",
//                 "court_type_source" => "inferred_from_sport"
//             ],
//             "home_last_10_results" => getLast10Results($m['home']['homeTeamId'] ?? 0, $events),
//             "away_last_10_results" => getLast10Results($m['away']['awayTeamId'] ?? 0, $events),
//             "home_points_scored_avg" => getTeamStats($m['home']['homeTeamId'] ?? 0, $events)['points_scored_avg'],
//             "home_points_conceded_avg" => getTeamStats($m['home']['homeTeamId'] ?? 0, $events)['points_conceded_avg'],
//             "away_points_scored_avg" => getTeamStats($m['away']['awayTeamId'] ?? 0, $events)['points_scored_avg'],
//             "away_points_conceded_avg" => getTeamStats($m['away']['awayTeamId'] ?? 0, $events)['points_conceded_avg'],
//             "home_home_win_rate" => getTeamStats($m['home']['homeTeamId'] ?? 0, $events)['home_win_rate'],
//             "away_away_win_rate" => getTeamStats($m['away']['awayTeamId'] ?? 0, $events)['away_win_rate'],
//             "last_10_h2h_results" => getLast10H2HResultsWithDate(
//                 $m['home']['homeTeamId'] ?? 0,
//                 $m['away']['awayTeamId'] ?? 0,
//                 $events
//             ),
//             "home_team_players" => getTeamPlayers($m['home']['homeTeamId'] ?? 0, $apiBase, $injuries),
//             "away_team_players" => getTeamPlayers($m['away']['awayTeamId'] ?? 0, $apiBase, $injuries),
//             "home_recent_form" => getRecentForm($m['home']['homeTeamId'] ?? 0, $events),
//             "away_recent_form" => getRecentForm($m['away']['awayTeamId'] ?? 0, $events),
//             "home_home_away_stats" => getHomeAwayStats($m['home']['homeTeamId'] ?? 0, $events),
//             "away_home_away_stats" => getHomeAwayStats($m['away']['awayTeamId'] ?? 0, $events)
//         ]
//     ];

//     // ================================
//     // COLLECT MISSING DATA (FOR UI)
//     // ================================
//     $missingDataPerBatch[$matchData['processed_signature']] = [
//         "id" => $m['id'] ?? "",
//         "leagueID" => $m['leagueId'] ?? "",
//         "leagueLogo" => $m['leagueLogo'] ?? "",

//         "date" => $m['date'] ?? "",
//         "stadium" => $m['venue'] ?? "",

//         "home" => [
//             "team" => $m['home']['team'] ?? "",
//             "logo" => $m['home']['logo'] ?? "",
//             "teamId" => $m['home']['homeTeamId'] ?? "",
//             "player" => [
//                 "name" => $m['home']['player']['name'] ?? ""
//             ]
//         ],

//         "away" => [
//             "team" => $m['away']['team'] ?? "",
//             "logo" => $m['away']['logo'] ?? "",
//             "teamId" => $m['away']['awayTeamId'] ?? "",
//             "player" => [
//                 "name" => $m['away']['player']['name'] ?? ""
//             ]
//         ],

//         "score" => [
//             "home" => $m['score']['home'] ?? "",
//             "away" => $m['score']['away'] ?? ""
//         ]
//     ];


//     $processedData[] = $matchData;
//     $processedBatch[] = $matchData;
//     $state['processed_ids'][] = $m['eventID'];
// }

// // ================================
// // SAVE DATA
// // ================================
// file_put_contents($processedFile, json_encode($processedData, JSON_PRETTY_PRINT));
// file_put_contents($stateFile, json_encode($state, JSON_PRETTY_PRINT));

// // ================================
// // AI PREDICTION
// // ================================
// $aiPredictions = runAIPrediction($sportKey, $processedBatch, $missingDataPerBatch);

// // ================================
// // RESPONSE
// // ================================
// echo json_encode([
//     "message" => "Batch processed successfully with AI predictions",
//     "batch_size" => count($processedBatch),
//     "total_matches" => $totalMatches,
//     "processed_so_far" => empty($aiPredictions) ? $processedCount : count($processedData),
//     "ai_prediction_file" => $aiPredictions
// ], JSON_PRETTY_PRINT);
// // ----------------------- END --------------------





// // ---------------------------------------
// // BASKETBALL MATCH PROCESSOR (FULLY WORKING OPTIMIZED, CATCHE & RESUMABLE IN BATCH OF 10 OF A SINGLE DATE)
// // ---------------------------------------
// set_time_limit(0); // 0 = unlimited execution time

// header('Content-Type: application/json; charset=utf-8');

// // ---------------------------------------
// // API CONFIG
// // ---------------------------------------
// $tsdbApiKey = "893077";
// $apiBase = "https://www.thesportsdb.com/api/v1/json/$tsdbApiKey/";
// $srApiKey = 'bUAWYgInyh1gBESvHYrU56dd9XlF9tVIsqwsInrq';
// $srBase   = "https://api.sportradar.com/nba/trial/v8/en";

// // ---------------------------------------
// $today = date('Y-m-d');
// $sport = "Basketball";

// // ---------------------------------------
// // FILES
// // ---------------------------------------
// $processedFile = 'weekmatch.json';
// $stateFile = 'processor_state.json';
// $seasonCacheFile = 'season_cache.json';

// // ---------------------------------------
// // HELPER: FETCH WITH RETRY
// // ---------------------------------------
// function fetchUrlWithRetry($url, $tries=3, $sleep=2){
//     for($i=0;$i<$tries;$i++){
//         $res=@file_get_contents($url);
//         if($res!==false) return json_decode($res,true);
//         sleep($sleep);
//     }
//     return null;
// }

// // ---------------------------------------
// // LOAD STATE
// // ---------------------------------------
// $state = file_exists($stateFile) ? json_decode(file_get_contents($stateFile), true) : ['processed_ids'=>[]];

// // ---------------------------------------
// // LOAD SEASON CACHE
// // ---------------------------------------
// $seasonCache = file_exists($seasonCacheFile) ? json_decode(file_get_contents($seasonCacheFile), true) : [];

// // ---------------------------------------
// // LOAD PROCESSED DATA
// // ---------------------------------------
// $processedData = file_exists($processedFile) ? json_decode(file_get_contents($processedFile), true) : [];
// if(!is_array($processedData)) $processedData=[];

// // ---------------------------------------
// // HELPER FUNCTIONS
// // ---------------------------------------
// function getSeasonEventsCached($leagueId, $season, $apiBase){
//     global $seasonCache, $seasonCacheFile;
//     $key="$leagueId-$season";
//     if(!isset($seasonCache[$key])){
//         $data = fetchUrlWithRetry("{$apiBase}eventsseason.php?id=$leagueId&s=$season");
//         $seasonCache[$key]=$data['events']??[];
//         file_put_contents($seasonCacheFile,json_encode($seasonCache,JSON_PRETTY_PRINT));
//     }
//     return $seasonCache[$key];
// }

// function getLast10Results($teamId,$events){
//     $out=[];
//     foreach($events as $e){
//         if($e['idHomeTeam']==$teamId||$e['idAwayTeam']==$teamId){
//             if($e['intHomeScore']===null||$e['intAwayScore']===null) continue;
//             $home = $e['idHomeTeam']==$teamId;
//             $ts=$home?$e['intHomeScore']:$e['intAwayScore'];
//             $os=$home?$e['intAwayScore']:$e['intHomeScore'];
//             $out[]= [
//                 "date"=>$e['dateEvent'],
//                 "opponent"=>$home?$e['strAwayTeam']:$e['strHomeTeam'],
//                 "venue"=>$home?"Home":"Away",
//                 "team_score"=>$ts,
//                 "opp_score"=>$os,
//                 "result"=>$ts>$os?"W":($ts<$os?"L":"D")
//             ];
//         }
//     }
//     usort($out,fn($a,$b)=>strtotime($b['date'])-strtotime($a['date']));
//     return array_slice($out,0,10);
// }

// function getTeamStats($id,$events){
//     $s=$c=$g=$hw=$hg=$aw=$ag=0;
//     foreach($events as $e){
//         if($e['intHomeScore']===null||$e['intAwayScore']===null) continue;
//         if($e['idHomeTeam']==$id){ $g++; $hg++; $s+=$e['intHomeScore']; $c+=$e['intAwayScore']; if($e['intHomeScore']>$e['intAwayScore'])$hw++; }
//         if($e['idAwayTeam']==$id){ $g++; $ag++; $s+=$e['intAwayScore']; $c+=$e['intHomeScore']; if($e['intAwayScore']>$e['intHomeScore'])$aw++; }
//     }
//     return [
//         "points_scored_avg"=>$g?round($s/$g,2):0,
//         "points_conceded_avg"=>$g?round($c/$g,2):0,
//         "home_win_rate"=>$hg?round(($hw/$hg)*100,2):0,
//         "away_win_rate"=>$ag?round(($aw/$ag)*100,2):0
//     ];
// }

// function getLast10H2HResultsWithDate($homeId,$awayId,$events){
//     $out=[];
//     foreach($events as $e){
//         if(($e['idHomeTeam']==$homeId&&$e['idAwayTeam']==$awayId)||($e['idHomeTeam']==$awayId&&$e['idAwayTeam']==$homeId)){
//             $out[]= [
//                 "date"=>$e['dateEvent'],
//                 "home_team"=>$e['strHomeTeam'],
//                 "away_team"=>$e['strAwayTeam'],
//                 "home_score"=>$e['intHomeScore'],
//                 "away_score"=>$e['intAwayScore'],
//                 "result"=>($e['intHomeScore']===null && $e['intAwayScore']===null)?null:($e['intHomeScore']>$e['intAwayScore']?"W":($e['intHomeScore']<$e['intAwayScore']?"L":"D"))
//             ];
//         }
//     }
//     usort($out,fn($a,$b)=>strtotime($b['date'])-strtotime($a['date']));
//     return array_slice($out,0,10);
// }

// function getSportradarPlayersAndInjuries($srBase,$key){
//     $data=fetchUrlWithRetry("$srBase/league/injuries.json?api_key=$key");
//     $out=[];
//     if(!empty($data['teams'])){
//         foreach($data['teams'] as $t){
//             foreach($t['players'] as $p){
//                 $out[strtolower($p['full_name'])]=[
//                     "injury_status"=>$p['injuries'][0]['status']??"Healthy",
//                     "injury_desc"=>$p['injuries'][0]['desc']??null
//                 ];
//             }
//         }
//     }
//     return $out;
// }

// function getTeamPlayers($teamId,$apiBase,$inj){
//     $data=fetchUrlWithRetry("{$apiBase}lookup_all_players.php?id=$teamId");
//     $out=[];
//     foreach($data['player']??[] as $p){
//         $k=strtolower($p['strPlayer']);
//         $out[]= [
//             "name"=>$p['strPlayer'],
//             "position"=>$p['strPosition'],
//             "injury_status"=>$inj[$k]['injury_status']??"Healthy",
//             "injury_desc"=>$inj[$k]['injury_desc']??null
//         ];
//     }
//     return $out;
// }

// function getRecentForm($id,$events){
//     $r=array_slice(getLast10Results($id,$events),0,5);
//     return [
//         "last_5_matches"=>array_column($r,'result'),
//         "goals_scored"=>array_column($r,'team_score'),
//         "goals_conceded"=>array_column($r,'opp_score')
//     ];
// }

// function getHomeAwayStats($id,$events){
//     $w=$d=$l=$s=$c=0;
//     foreach($events as $e){
//         if($e['idHomeTeam']==$id && $e['intHomeScore']!==null){
//             $s+=$e['intHomeScore']; $c+=$e['intAwayScore'];
//             if($e['intHomeScore']>$e['intAwayScore'])$w++;
//             elseif($e['intHomeScore']==$e['intAwayScore'])$d++;
//             else $l++;
//         }
//     }
//     $g=$w+$d+$l;
//     return [
//         "home_wins"=>$w,"home_draws"=>$d,"home_losses"=>$l,
//         "home_goals_scored_avg"=>$g?round($s/$g,2):0,
//         "home_goals_conceded_avg"=>$g?round($c/$g,2):0
//     ];
// }

// function mapStatus($s,$d){
//     return ["NS"=>"Not Started","FT"=>"Finished","Q1"=>"1st Quarter","Q2"=>"2nd Quarter","Q3"=>"3rd Quarter","Q4"=>"4th Quarter","HT"=>"Half Time","OT"=>"Overtime"][strtoupper($s)]??$d;
// }

// // ---------------------------------------
// // PROCESS INCREMENTAL BATCH
// // ---------------------------------------
// $injuries = getSportradarPlayersAndInjuries($srBase,$srApiKey);

// // Fetch today matches
// $dayData = fetchUrlWithRetry("{$GLOBALS['apiBase']}eventsday.php?d=$today&s=$sport");
// $matches = $dayData['events']??[];
// $totalMatches = count($matches);
// if(!$matches){ echo json_encode(["message"=>"No matches today"]); exit; }

// $batchSize=10;
// $processedCount=count($processedData);
// $nextBatch=array_slice($matches,$processedCount,$batchSize);

// foreach($nextBatch as $m){
//     $events=[];

//     // Use cached historical seasons
//     $currentSeason=$m['strSeason']??date('Y');
//     $seasons=["2025-2026","2024-2025","2023-2024","2022-2023","2021-2022","2020-2021"];

//     foreach($seasons as $s){
//         if($s==$currentSeason){
//             // Always refresh current/ongoing season
//             $seasonEvents=fetchUrlWithRetry("{$apiBase}eventsseason.php?id={$m['idLeague']}&s=$s")['events']??[];
//         } else {
//             $seasonEvents=getSeasonEventsCached($m['idLeague'],$s,$apiBase);
//         }
//         if($seasonEvents) $events=array_merge($events,$seasonEvents);
//     }

//     $processedData[]=[
//         "processed_signature"=>uniqid("match_",true),
//         "league"=>"Basketball",
//         "match_fixture"=>[
//             "date"=>$m['dateEvent'],
//             "time"=>$m['strTime'],
//             "home_team"=>$m['strHomeTeam'],
//             "away_team"=>$m['strAwayTeam'],
//             "league_name"=>$m['strLeague'],
//             "league_id"=>$m['idLeague'],
//             "season"=>$m['strSeason'],
//             "status"=>mapStatus($m['strStatus'],$m['strStatus']),
//             "venue"=>[
//                 "name"=>$m['strVenue']??"Unknown",
//                 "home_team_advantage"=>true,
//                 "court_type"=>"indoor",
//                 "court_type_source"=>"inferred_from_sport"
//             ],
//             "home_last_10_results"=>getLast10Results($m['idHomeTeam'],$events),
//             "away_last_10_results"=>getLast10Results($m['idAwayTeam'],$events),
//             "home_points_scored_avg"=>getTeamStats($m['idHomeTeam'],$events)['points_scored_avg'],
//             "home_points_conceded_avg"=>getTeamStats($m['idHomeTeam'],$events)['points_conceded_avg'],
//             "away_points_scored_avg"=>getTeamStats($m['idAwayTeam'],$events)['points_scored_avg'],
//             "away_points_conceded_avg"=>getTeamStats($m['idAwayTeam'],$events)['points_conceded_avg'],
//             "home_home_win_rate"=>getTeamStats($m['idHomeTeam'],$events)['home_win_rate'],
//             "away_away_win_rate"=>getTeamStats($m['idAwayTeam'],$events)['away_win_rate'],
//             "last_10_h2h_results"=>getLast10H2HResultsWithDate($m['idHomeTeam'],$m['idAwayTeam'],$events),
//             "home_team_players"=>getTeamPlayers($m['idHomeTeam'],$apiBase,$injuries),
//             "away_team_players"=>getTeamPlayers($m['idAwayTeam'],$apiBase,$injuries),
//             "home_recent_form"=>getRecentForm($m['idHomeTeam'],$events),
//             "away_recent_form"=>getRecentForm($m['idAwayTeam'],$events),
//             "home_home_away_stats"=>getHomeAwayStats($m['idHomeTeam'],$events),
//             "away_home_away_stats"=>getHomeAwayStats($m['idAwayTeam'],$events)
//         ]
//     ];

//     $state['processed_ids'][]=$m['idEvent'];
// }

// // ---------------------------------------
// // SAVE STATE & DATA
// // ---------------------------------------
// file_put_contents($processedFile,json_encode($processedData,JSON_PRETTY_PRINT));
// file_put_contents($stateFile,json_encode($state,JSON_PRETTY_PRINT));

// // ---------------------------------------
// echo json_encode([
//     "message"=>"Processed batch successfully",
//     "batch_size"=>count($nextBatch),
//     "total_matches"=>$totalMatches,
//     "processed_so_far"=>count($processedData)
// ],JSON_PRETTY_PRINT);