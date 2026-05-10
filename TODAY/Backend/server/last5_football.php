<?php

// --------------------------------
// FULL EDGE FOOTBALL
// --------------------------------
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=utf-8");

set_time_limit(0);
ignore_user_abort(true);

ini_set('display_errors', 0);
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/cron_error.log');
error_reporting(E_ALL);

include_once 'GETAIPREDICT_FOOTBALL.PHP';

// ================================
// CONFIG
// ================================
$sportKey = "Football";
$tsdbApiKey = "893077"; // TheSportsDB paid key
$apiBase = "https://www.thesportsdb.com/api/v1/json/$tsdbApiKey/";
$srApiKey = ''; // Optional Sportradar key for football if used
$srBase  = '';  // Optional Sportradar base URL

// ================================
// FILE PATHS & BATCH SIZE
// ================================
$processedFile       = 'weekmatch_football_processor.json';
$stateFile           = 'processor_state_football.json';
$seasonCacheFile     = 'season_cache_football.json';
$weeklyMatchesFile   = 'weekmatch_football.json';
$batchSize           = 5;

// ================================
// SHUTDOWN CLEANUP
// ================================
register_shutdown_function(function () {
    $error = error_get_last();
    if ($error && in_array($error['type'], [E_ERROR, E_CORE_ERROR, E_COMPILE_ERROR, E_PARSE])) {
        // Save football season cache on fatal errors
        file_put_contents(__DIR__ . '/season_cache_football.json', json_encode([], JSON_PRETTY_PRINT));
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

/**
 * Map football match status codes to human-readable text
 */
function mapStatus($statusCode, $default = 'Unknown') {
    return [
        // Upcoming / Not started
        "NS"        => "Not Started",
        "TBA"       => "Upcoming",
        "SCHEDULED" => "Scheduled",
        

        // Live
        "HT"        => "Half Time",
        "1H"        => "1st Half",
        "2H"        => "2nd Half",
        "ET"        => "Extra Time",
        "PEN"       => "Penalty Shootout",
        "LIVE"      => "Live",
        "IN_PLAY"   => "Live",
        "LIVE_STREAM"=> "Live",
        "LIVE_PLAY" => "Live",
        "LIVE_BALL" => "Live",
        "LIVE_TIME" => "Live",
        "LIVE_SCORE"=> "Live",
        "LIVE_MIN"  => "Live",
        "LIVE_1H"   => "Live",
        "LIVE_2H"   => "Live",
        "LIVE_ET"   => "Live",
        "LIVE_PEN"  => "Live",
        "LIVE_HT"   => "Live",
        "LIVE_OVERTIME" => "Live",
        "LIVE_EXTRA_TIME" => "Live",
        "LIVE_PENALTIES"  => "Live",
        "LIVE_SECOND_HALF" => "Live",
        "LIVE_FIRST_HALF"  => "Live",
        "LIVE_KICKOFF"    => "Live",
        "LIVE_FIRST_HALF_STARTED" => "Live",
        "LIVE_SECOND_HALF_STARTED"=> "Live",
        "LIVE_EXTRA_TIME_STARTED" => "Live",
        "LIVE_PENALTY_SHOOTOUT_STARTED" => "Live",
        "LIVE_GOAL"  => "Live",
        "LIVE_YELLOW_CARD" => "Live",
        "LIVE_RED_CARD"    => "Live",
        "LIVE_SUBSTITUTION"=> "Live",
        "LIVE_INJURY"     => "Live",
        "LIVE_FOUL"       => "Live",

        // Finished
        "FT"        => "Finished",
        "AOT"       => "Finished",
        "FINISHED"  => "Finished",


        // Postponed / Cancelled
        "PST"       => "Postponed",
        "CANC"      => "Cancelled",
        "SUSP"      => "Suspended"

    ][strtoupper($statusCode)] ?? $default;
}


// ==========================================
// GET LAST 10 MATCH RESULTS (FOOTBALL)
// USING searchevents.php (TEAM NAME BASED)
// ==========================================
function getLast10Results($teamName, $apiKey, $seasons) {

    $allMatches = [];
    $seenKeys   = [];

    // 1️⃣ Base search (no season)
    $urls = [
        "https://www.thesportsdb.com/api/v1/json/$apiKey/searchevents.php?e=" . urlencode($teamName)
    ];

    // 2️⃣ Search across seasons
    foreach ($seasons as $season) {
        $urls[] = "https://www.thesportsdb.com/api/v1/json/$apiKey/searchevents.php?e=" . urlencode($teamName) . "&s=$season";
    }

    foreach ($urls as $url) {

        $json = @file_get_contents($url);
        if (!$json) continue;

        $data = json_decode($json, true);
        if (empty($data['event'])) continue;

        foreach ($data['event'] as $e) {

            // Unique key (prevents duplicates)
            $key = $e['idEvent'] ?? md5(
                ($e['dateEvent'] ?? '') .
                ($e['strHomeTeam'] ?? '') .
                ($e['strAwayTeam'] ?? '')
            );

            if (isset($seenKeys[$key])) continue;

            $homeScore = isset($e['intHomeScore']) ? (int)$e['intHomeScore'] : null;
            $awayScore = isset($e['intAwayScore']) ? (int)$e['intAwayScore'] : null;

            // Skip unfinished matches
            if ($homeScore === null || $awayScore === null) continue;

            $isHome = ($e['strHomeTeam'] === $teamName);

            if ($homeScore === $awayScore) {
                $result = 'D';
            } elseif (
                ($isHome && $homeScore > $awayScore) ||
                (!$isHome && $awayScore > $homeScore)
            ) {
                $result = 'W';
            } else {
                $result = 'L';
            }

            $allMatches[] = [
                "date"      => $e['dateEvent'] ?? null,
                "opponent"  => $isHome ? ($e['strAwayTeam'] ?? 'Unknown') : ($e['strHomeTeam'] ?? 'Unknown'),
                "venue"     => $isHome ? "HOME" : "AWAY",
                "team_score"=> $isHome ? $homeScore : $awayScore,
                "opp_score" => $isHome ? $awayScore : $homeScore,
                "result"    => $result
            ];

            $seenKeys[$key] = true;
        }
    }

    // Sort newest first
    usort($allMatches, fn($a, $b) =>
        strtotime($b['date'] ?? '1970-01-01') - strtotime($a['date'] ?? '1970-01-01')
    );

    return array_slice($allMatches, 0, 10);
}

// ==========================================
// GET TEAM STATS (FOOTBALL)
// USING searchevents.php DATA
// ==========================================
function getTeamStats($teamName, $apiKey, $seasons) {

    $matches = [];
    $seen    = [];

    // Base search
    $urls = [
        "https://www.thesportsdb.com/api/v1/json/$apiKey/searchevents.php?e=" . urlencode($teamName)
    ];

    // Season-based search
    foreach ($seasons as $season) {
        $urls[] = "https://www.thesportsdb.com/api/v1/json/$apiKey/searchevents.php?e=" . urlencode($teamName) . "&s=$season";
    }

    foreach ($urls as $url) {
        $json = @file_get_contents($url);
        if (!$json) continue;

        $data = json_decode($json, true);
        if (empty($data['event'])) continue;

        foreach ($data['event'] as $e) {

            $key = $e['idEvent'] ?? md5(
                ($e['dateEvent'] ?? '') .
                ($e['strHomeTeam'] ?? '') .
                ($e['strAwayTeam'] ?? '')
            );

            if (isset($seen[$key])) continue;

            if ($e['intHomeScore'] === null || $e['intAwayScore'] === null) continue;

            $matches[] = $e;
            $seen[$key] = true;
        }
    }

    // -----------------------------
    // Compute football statistics
    // -----------------------------
    $goalsFor = $goalsAgainst = $games = 0;
    $homeGames = $awayGames = 0;
    $homeWins = $awayWins = 0;

    foreach ($matches as $m) {

        if ($m['strHomeTeam'] === $teamName) {
            $games++;
            $homeGames++;
            $goalsFor     += (int)$m['intHomeScore'];
            $goalsAgainst += (int)$m['intAwayScore'];
            if ($m['intHomeScore'] > $m['intAwayScore']) $homeWins++;
        }

        if ($m['strAwayTeam'] === $teamName) {
            $games++;
            $awayGames++;
            $goalsFor     += (int)$m['intAwayScore'];
            $goalsAgainst += (int)$m['intHomeScore'];
            if ($m['intAwayScore'] > $m['intHomeScore']) $awayWins++;
        }
    }

    return [
        "goals_scored_avg"   => $games ? round($goalsFor / $games, 2) : 0,
        "goals_conceded_avg" => $games ? round($goalsAgainst / $games, 2) : 0,
        "home_win_rate"      => $homeGames ? round(($homeWins / $homeGames) * 100, 2) : 0,
        "away_win_rate"      => $awayGames ? round(($awayWins / $awayGames) * 100, 2) : 0
    ];
}

// ==========================================
// GET LAST 10 H2H RESULTS (FOOTBALL)
// USING searchevents.php
// ==========================================
function getLast10H2HResultsWithDate($homeTeamName, $awayTeamName, $apiKey, $seasons) {

    $allMatches = [];
    $seenKeys   = [];

    // Search both directions
    $pairs = [
        [$homeTeamName, $awayTeamName],
        [$awayTeamName, $homeTeamName]
    ];

    foreach ($pairs as [$home, $away]) {

        // Base search
        $urls = [
            "https://www.thesportsdb.com/api/v1/json/$apiKey/searchevents.php?e=" . urlencode("$home vs $away")
        ];

        // Season searches
        foreach ($seasons as $season) {
            $urls[] =
                "https://www.thesportsdb.com/api/v1/json/$apiKey/searchevents.php?e="
                . urlencode("$home vs $away") . "&s=$season";
        }

        foreach ($urls as $url) {
            $json = @file_get_contents($url);
            if (!$json) continue;

            $data = json_decode($json, true);
            if (empty($data['event'])) continue;

            foreach ($data['event'] as $e) {

                // Skip unfinished matches
                if ($e['intHomeScore'] === null || $e['intAwayScore'] === null) continue;

                $key = $e['idEvent'] ?? md5(
                    ($e['dateEvent'] ?? '') .
                    ($e['strHomeTeam'] ?? '') .
                    ($e['strAwayTeam'] ?? '')
                );

                if (isset($seenKeys[$key])) continue;

                $allMatches[] = [
                    "date"        => $e['dateEvent'] ?? null,
                    "home_team"   => $e['strHomeTeam'] ?? null,
                    "away_team"   => $e['strAwayTeam'] ?? null,
                    "home_score"  => (int)$e['intHomeScore'],
                    "away_score"  => (int)$e['intAwayScore'],
                    "league"      => $e['strLeague'] ?? null,
                    "season"      => $e['strSeason'] ?? null
                ];

                $seenKeys[$key] = true;
            }
        }
    }

    // Sort by most recent
    usort($allMatches, fn($a, $b) =>
        strtotime($b['date'] ?? '1970-01-01') - strtotime($a['date'] ?? '1970-01-01')
    );

    return array_slice($allMatches, 0, 10);
}

// ==========================================
// GET RECENT FORM (LAST 5 MATCHES)
// homeOrAway not needed here, just teamName
// ==========================================
function getRecentForm($teamName, $apiKey, $seasons) {

    $matches = [];
    $seen    = [];

    // Build all URLs to fetch
    $urls = [
        "https://www.thesportsdb.com/api/v1/json/$apiKey/searchevents.php?e=" . urlencode($teamName)
    ];

    foreach ($seasons as $season) {
        $urls[] = "https://www.thesportsdb.com/api/v1/json/$apiKey/searchevents.php?e="
            . urlencode($teamName) . "&s=$season";
    }

    foreach ($urls as $url) {
        $json = @file_get_contents($url);
        if (!$json) continue;

        $data = json_decode($json, true);
        if (empty($data['event'])) continue;

        foreach ($data['event'] as $e) {

            if ($e['intHomeScore'] === null || $e['intAwayScore'] === null) continue;

            $isHome = strcasecmp($e['strHomeTeam'], $teamName) === 0;
            $isAway = strcasecmp($e['strAwayTeam'], $teamName) === 0;

            // Skip if team not involved
            if (!$isHome && !$isAway) continue;

            $key = $e['idEvent'] ?? md5(
                ($e['dateEvent'] ?? '') .
                ($e['strHomeTeam'] ?? '') .
                ($e['strAwayTeam'] ?? '')
            );

            if (isset($seen[$key])) continue;
            $seen[$key] = true;

            $teamScore = $isHome ? (int)$e['intHomeScore'] : (int)$e['intAwayScore'];
            $oppScore  = $isHome ? (int)$e['intAwayScore'] : (int)$e['intHomeScore'];

            $matches[] = [
                "date"       => $e['dateEvent'],
                "team_score" => $teamScore,
                "opp_score"  => $oppScore,
                "result"     => $teamScore > $oppScore ? "W" : ($teamScore < $oppScore ? "L" : "D")
            ];
        }
    }

    // Sort newest first
    usort($matches, fn($a, $b) =>
        strtotime($b['date'] ?? '1970-01-01') - strtotime($a['date'] ?? '1970-01-01')
    );

    $last5 = array_slice($matches, 0, 5);

    return [
        "last_5_matches" => array_column($last5, 'result'),
        "goals_scored"   => array_column($last5, 'team_score'),
        "goals_conceded" => array_column($last5, 'opp_score')
    ];
}


// ==========================================
// GET HOME / AWAY STATS (FOOTBALL)
// homeOrAway = "home" or "away"
// ==========================================
function getHomeAwayStats($teamName, $apiKey, $seasons, $homeOrAway = "home") {

    $wins = $draws = $losses = 0;
    $scored = $conceded = 0;
    $seen = [];

    $urls = [
        "https://www.thesportsdb.com/api/v1/json/$apiKey/searchevents.php?e=" . urlencode($teamName)
    ];

    foreach ($seasons as $season) {
        $urls[] =
            "https://www.thesportsdb.com/api/v1/json/$apiKey/searchevents.php?e="
            . urlencode($teamName) . "&s=$season";
    }

    foreach ($urls as $url) {

        $json = @file_get_contents($url);
        if (!$json) continue;

        $data = json_decode($json, true);
        if (empty($data['event'])) continue;

        foreach ($data['event'] as $e) {

            if ($e['intHomeScore'] === null || $e['intAwayScore'] === null) continue;

            $isHomeTeam = strcasecmp($e['strHomeTeam'], $teamName) === 0;
            $isAwayTeam = strcasecmp($e['strAwayTeam'], $teamName) === 0;

            if ($homeOrAway === "home" && !$isHomeTeam) continue;
            if ($homeOrAway === "away" && !$isAwayTeam) continue;

            $key = $e['idEvent'] ?? md5(
                ($e['dateEvent'] ?? '') .
                ($e['strHomeTeam'] ?? '') .
                ($e['strAwayTeam'] ?? '')
            );

            if (isset($seen[$key])) continue;
            $seen[$key] = true;

            // Scores depending on home/away
            if ($homeOrAway === "home") {
                $hs = (int)$e['intHomeScore'];
                $as = (int)$e['intAwayScore'];
            } else {
                $hs = (int)$e['intAwayScore'];
                $as = (int)$e['intHomeScore'];
            }

            $scored += $hs;
            $conceded += $as;

            if ($hs > $as) $wins++;
            elseif ($hs == $as) $draws++;
            else $losses++;
        }
    }

    $games = $wins + $draws + $losses;

    return [
        "wins" => $wins,
        "draws" => $draws,
        "losses" => $losses,
        "goals_scored_avg" => $games ? round($scored / $games, 2) : 0,
        "goals_conceded_avg" => $games ? round($conceded / $games, 2) : 0
    ];
}



// ================================
// LOAD WEEKLY FOOTBALL MATCHES
// ================================
$today = date('Y-m-d');
$refreshWeekly = false;

// If file does not exist or is empty → refresh
if (!file_exists($weeklyMatchesFile) || empty(trim(file_get_contents($weeklyMatchesFile)))) {
    $refreshWeekly = true;
} else {
    $weeklyMatchesData = json_decode(file_get_contents($weeklyMatchesFile), true);
    $allMatches = $weeklyMatchesData['Football'] ?? [];

    $hasToday = false;
    foreach ($allMatches as $m) {
        if (!empty($m['date']) && substr($m['date'], 0, 10) === $today) {
            $hasToday = true;
            break;
        }
    }

    // Refresh if no matches or today missing
    if (!$allMatches || !$hasToday) {
        $refreshWeekly = true;
    }
}

// Refresh weekly matches if needed
if ($refreshWeekly) {
    include __DIR__ . '/weekmatch_football.php';
    $weeklyMatchesData = json_decode(file_get_contents($weeklyMatchesFile), true);
}

// Final validation
$allMatches = $weeklyMatchesData['Football'] ?? [];
if (!$allMatches) {
    echo json_encode([
        "message" => "No weekly football matches found"
    ], JSON_PRETTY_PRINT);
    exit;
}

// ================================
// LOAD STATE & DATA (WEEK-AWARE | FOOTBALL)
// ================================
$now = new DateTime();
$currentWeekSignature = (clone $now)
    ->modify('sunday this week')
    ->format('Y-m-d');

// -----------------------------
// Load state safely (HARDENED)
// -----------------------------
$state = [];

if (file_exists($stateFile)) {

    // Read with shared lock to avoid mid-write corruption
    $fp = fopen($stateFile, 'r');
    if ($fp) {
        flock($fp, LOCK_SH);
        $raw = stream_get_contents($fp);
        flock($fp, LOCK_UN);
        fclose($fp);

        if ($raw !== false && $raw !== '') {
            $decoded = json_decode($raw, true);

            // Accept only valid associative arrays
            if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                $state = $decoded;
            }
        }
    }
}

// Absolute safety fallback
if (!isset($state['processed_ids']) || !is_array($state['processed_ids'])) {
    $state = [
        'week_signature' => null,
        'processed_ids'  => []
    ];
}


// -----------------------------
// Detect new week
// -----------------------------
$storedWeekSignature = $state['week_signature'] ?? null;

if ($storedWeekSignature !== $currentWeekSignature) {
    // 🔥 NEW FOOTBALL WEEK → RESET EVERYTHING
    $state = [
        'week_signature' => $currentWeekSignature,
        'processed_ids'  => []
    ];
    $processedData = [];

    file_put_contents($stateFile, json_encode($state, JSON_PRETTY_PRINT));
    file_put_contents($processedFile, ""); // clear file
} else {
    // Same week → load processed matches
    if (file_exists($processedFile)) {
        $lines = file($processedFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
        $processedData = array_map(fn($line) => json_decode($line, true), $lines);
    } else {
        $processedData = [];
    }

    if (!is_array($processedData)) {
        $processedData = [];
    }
}

// ================================
// PROCESS MATCHES (TEMP ONLY, NO COMMIT | FOOTBALL)
// ================================
$processedCount = count($processedData);
$nextBatch      = array_slice($allMatches, $processedCount, $batchSize);
$totalMatches   = count($allMatches);

$processedBatch      = [];
$tempProcessedData   = [];
$tempProcessedIds    = [];
$missingDataPerBatch = [];

foreach ($nextBatch as $m) {
    if (empty($m['eventID']) || in_array($m['eventID'], $state['processed_ids'])) {
        continue;
    }

    // -----------------------------
    // LOAD SEASON EVENTS (FOOTBALL)
    // -----------------------------
    $events  = [];
    $seasons = ["2025-2026","2024-2025","2023-2024","2022-2023","2021-2022","2020-2021"];
    foreach ($seasons as $s) {
        $seasonData = fetchUrlWithRetry("{$apiBase}eventsseason.php?id={$m['leagueId']}&s=$s");
        if (!empty($seasonData['events'])) {
            $events = array_merge($events, $seasonData['events']);
        }
    }
    if (!$events) continue;

    // -----------------------------
    // PRE-COMPUTE STATS (PER TEAM)
    // -----------------------------
    $homeName = $m['home']['team'] ?? '';
    $awayName = $m['away']['team'] ?? '';
    $apiKey  = "893077"; // your TheSportsDB key

    $homeStats = getTeamStats($homeName, $apiKey, $seasons);
    $awayStats = getTeamStats($awayName, $apiKey, $seasons);

    // ================================
    // FULL MATCH DATA (FOOTBALL)
    // ================================
    $matchData = [
        "processed_signature" => uniqid("match_", true),
        "league" => "Football",
        "match_fixture" => [
            "date" => $m['date'] ?? null,
            "home_team" => $homeName ?: "Unknown",
            "away_team" => $awayName ?: "Unknown",
            "league_name" => $m['league'] ?? "Unknown",
            "league_id" => $m['leagueId'] ?? null,
            "season" => $m['season'] ?? "Unknown",
            "status" => mapStatus($m['status'] ?? "NS", $m['status'] ?? "NS"),
            "venue" => [
                "name" => $m['venue'] ?? "Unknown",
                "home_team_advantage" => true,
                "pitch_type" => "grass"
            ],
            "home_last_10_results" => getLast10Results($homeName, $tsdbApiKey, $seasons),
            "away_last_10_results" => getLast10Results($awayName, $tsdbApiKey, $seasons),
            "home_goals_scored_avg"   => $homeStats['goals_scored_avg'],
            "home_goals_conceded_avg" => $homeStats['goals_conceded_avg'],
            "away_goals_scored_avg"   => $awayStats['goals_scored_avg'],
            "away_goals_conceded_avg" => $awayStats['goals_conceded_avg'],
            "home_home_win_rate" => $homeStats['home_win_rate'],
            "away_away_win_rate" => $awayStats['away_win_rate'],
            "last_10_h2h_results" => getLast10H2HResultsWithDate($homeName, $awayName, $apiKey, $seasons),
            "home_recent_form" => getRecentForm($homeName, $apiKey, $seasons),
            "away_recent_form" => getRecentForm($awayName, $apiKey, $seasons),
            "home_home_stats" => getHomeAwayStats($homeName, $apiKey, $seasons),
            "away_away_stats" => getHomeAwayStats($awayName, $apiKey, $seasons)
        ]
    ];

    // ================================
    // COLLECT MISSING DATA (FOR UI / AI)
    // ================================
    $missingDataPerBatch[$matchData['processed_signature']] = [
        "id" => $m['id'] ?? "",
        "leagueID" => $m['leagueId'] ?? "",
        "leagueLogo" => $m['leagueLogo'] ?? "",
        "date" => $m['date'] ?? "",
        "stadium" => $m['venue'] ?? "",
        "home" => [
            "team" => $homeName,
            "logo" => $m['home']['logo'] ?? "",
            "teamId" => $m['home']['teamId'] ?? "",
            "player" => ["name" => $m['home']['player']['name'] ?? ""]
        ],
        "away" => [
            "team" => $awayName,
            "logo" => $m['away']['logo'] ?? "",
            "teamId" => $m['away']['teamId'] ?? "",
            "player" => ["name" => $m['away']['player']['name'] ?? ""]
        ],
        "score" => [
            "home" => $m['score']['home'] ?? "",
            "away" => $m['score']['away'] ?? ""
        ]
    ];

    // 🔴 TEMP ONLY — WAIT FOR AI
    $processedBatch[]    = $matchData;
    $tempProcessedData[] = $matchData;
    $tempProcessedIds[]  = $m['eventID'];
}

// ================================
// AI PREDICTION
// ================================
file_put_contents("A1.json", json_encode($processedBatch, JSON_PRETTY_PRINT));
$aiPredictions = runAIPrediction($sportKey, $processedBatch, $missingDataPerBatch);


// ================================
// COMMIT ONLY IF AI SUCCEEDS
// ================================
if (!empty($aiPredictions)) {

    // Merge temp batch into main processed data
    $processedData = array_merge($processedData, $tempProcessedData);
    $state['processed_ids'] = array_merge($state['processed_ids'], $tempProcessedIds);

    // Append each match as a single line (JSONL)
    foreach ($tempProcessedData as $match) {
        // encode WITHOUT JSON_PRETTY_PRINT to keep it one line
        $jsonLine = json_encode($match, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        file_put_contents($processedFile, $jsonLine . PHP_EOL, FILE_APPEND | LOCK_EX);
    }

    // Save state normally (pretty print is fine)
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
// // FULL EDGE FOOTBALL
// // --------------------------------
// header("Access-Control-Allow-Origin: *");
// header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
// header("Access-Control-Allow-Headers: Content-Type");
// header("Content-Type: application/json; charset=utf-8");

// set_time_limit(0);
// include_once 'GETAIPREDICT_FOOTBALL.PHP';

// // ================================
// // CONFIG
// // ================================
// $sportKey = "Football";
// $tsdbApiKey = "893077"; // TheSportsDB paid key
// $apiBase = "https://www.thesportsdb.com/api/v1/json/$tsdbApiKey/";
// $srApiKey = ''; // Optional Sportradar key for football if used
// $srBase  = '';  // Optional Sportradar base URL

// // ================================
// // FILE PATHS & BATCH SIZE
// // ================================
// $processedFile       = 'weekmatch_football_processor.json';
// $stateFile           = 'processor_state_football.json';
// $seasonCacheFile     = 'season_cache_football.json';
// $weeklyMatchesFile   = 'weekmatch_football.json';
// $batchSize           = 3;

// // ================================
// // SHUTDOWN CLEANUP
// // ================================
// register_shutdown_function(function () {
//     $error = error_get_last();
//     if ($error && in_array($error['type'], [E_ERROR, E_CORE_ERROR, E_COMPILE_ERROR, E_PARSE])) {
//         // Save football season cache on fatal errors
//         file_put_contents(__DIR__ . '/season_cache_football.json', json_encode([], JSON_PRETTY_PRINT));
//     }
// });

// // ================================
// // HELPERS
// // ================================
// function fetchUrlWithRetry($url, $tries = 3, $sleep = 2) {
//     for ($i = 0; $i < $tries; $i++) {
//         $res = @file_get_contents($url);
//         if ($res !== false) return json_decode($res, true);
//         sleep($sleep);
//     }
//     return null;
// }

// /**
//  * Map football match status codes to human-readable text
//  */
// function mapStatus($statusCode, $default = 'Unknown') {
//     return [
//         // Upcoming / Not started
//         "NS"        => "Not Started",
//         "TBA"       => "Upcoming",
//         "SCHEDULED" => "Scheduled",
        

//         // Live
//         "HT"        => "Half Time",
//         "1H"        => "1st Half",
//         "2H"        => "2nd Half",
//         "ET"        => "Extra Time",
//         "PEN"       => "Penalty Shootout",
//         "LIVE"      => "Live",
//         "IN_PLAY"   => "Live",
//         "LIVE_STREAM"=> "Live",
//         "LIVE_PLAY" => "Live",
//         "LIVE_BALL" => "Live",
//         "LIVE_TIME" => "Live",
//         "LIVE_SCORE"=> "Live",
//         "LIVE_MIN"  => "Live",
//         "LIVE_1H"   => "Live",
//         "LIVE_2H"   => "Live",
//         "LIVE_ET"   => "Live",
//         "LIVE_PEN"  => "Live",
//         "LIVE_HT"   => "Live",
//         "LIVE_OVERTIME" => "Live",
//         "LIVE_EXTRA_TIME" => "Live",
//         "LIVE_PENALTIES"  => "Live",
//         "LIVE_SECOND_HALF" => "Live",
//         "LIVE_FIRST_HALF"  => "Live",
//         "LIVE_KICKOFF"    => "Live",
//         "LIVE_FIRST_HALF_STARTED" => "Live",
//         "LIVE_SECOND_HALF_STARTED"=> "Live",
//         "LIVE_EXTRA_TIME_STARTED" => "Live",
//         "LIVE_PENALTY_SHOOTOUT_STARTED" => "Live",
//         "LIVE_GOAL"  => "Live",
//         "LIVE_YELLOW_CARD" => "Live",
//         "LIVE_RED_CARD"    => "Live",
//         "LIVE_SUBSTITUTION"=> "Live",
//         "LIVE_INJURY"     => "Live",
//         "LIVE_FOUL"       => "Live",

//         // Finished
//         "FT"        => "Finished",
//         "AOT"       => "Finished",
//         "FINISHED"  => "Finished",


//         // Postponed / Cancelled
//         "PST"       => "Postponed",
//         "CANC"      => "Cancelled",
//         "SUSP"      => "Suspended"

//     ][strtoupper($statusCode)] ?? $default;
// }


// // ==========================================
// // GET LAST 10 MATCH RESULTS (FOOTBALL)
// // USING searchevents.php (TEAM NAME BASED)
// // ==========================================
// function getLast10Results($teamName, $apiKey, $seasons) {

//     $allMatches = [];
//     $seenKeys   = [];

//     // 1️⃣ Base search (no season)
//     $urls = [
//         "https://www.thesportsdb.com/api/v1/json/$apiKey/searchevents.php?e=" . urlencode($teamName)
//     ];

//     // 2️⃣ Search across seasons
//     foreach ($seasons as $season) {
//         $urls[] = "https://www.thesportsdb.com/api/v1/json/$apiKey/searchevents.php?e=" . urlencode($teamName) . "&s=$season";
//     }

//     foreach ($urls as $url) {

//         $json = @file_get_contents($url);
//         if (!$json) continue;

//         $data = json_decode($json, true);
//         if (empty($data['event'])) continue;

//         foreach ($data['event'] as $e) {

//             // Unique key (prevents duplicates)
//             $key = $e['idEvent'] ?? md5(
//                 ($e['dateEvent'] ?? '') .
//                 ($e['strHomeTeam'] ?? '') .
//                 ($e['strAwayTeam'] ?? '')
//             );

//             if (isset($seenKeys[$key])) continue;

//             $homeScore = isset($e['intHomeScore']) ? (int)$e['intHomeScore'] : null;
//             $awayScore = isset($e['intAwayScore']) ? (int)$e['intAwayScore'] : null;

//             // Skip unfinished matches
//             if ($homeScore === null || $awayScore === null) continue;

//             $isHome = ($e['strHomeTeam'] === $teamName);

//             if ($homeScore === $awayScore) {
//                 $result = 'D';
//             } elseif (
//                 ($isHome && $homeScore > $awayScore) ||
//                 (!$isHome && $awayScore > $homeScore)
//             ) {
//                 $result = 'W';
//             } else {
//                 $result = 'L';
//             }

//             $allMatches[] = [
//                 "date"      => $e['dateEvent'] ?? null,
//                 "opponent"  => $isHome ? ($e['strAwayTeam'] ?? 'Unknown') : ($e['strHomeTeam'] ?? 'Unknown'),
//                 "venue"     => $isHome ? "HOME" : "AWAY",
//                 "team_score"=> $isHome ? $homeScore : $awayScore,
//                 "opp_score" => $isHome ? $awayScore : $homeScore,
//                 "result"    => $result
//             ];

//             $seenKeys[$key] = true;
//         }
//     }

//     // Sort newest first
//     usort($allMatches, fn($a, $b) =>
//         strtotime($b['date'] ?? '1970-01-01') - strtotime($a['date'] ?? '1970-01-01')
//     );

//     return array_slice($allMatches, 0, 10);
// }

// // ==========================================
// // GET TEAM STATS (FOOTBALL)
// // USING searchevents.php DATA
// // ==========================================
// function getTeamStats($teamName, $apiKey, $seasons) {

//     $matches = [];
//     $seen    = [];

//     // Base search
//     $urls = [
//         "https://www.thesportsdb.com/api/v1/json/$apiKey/searchevents.php?e=" . urlencode($teamName)
//     ];

//     // Season-based search
//     foreach ($seasons as $season) {
//         $urls[] = "https://www.thesportsdb.com/api/v1/json/$apiKey/searchevents.php?e=" . urlencode($teamName) . "&s=$season";
//     }

//     foreach ($urls as $url) {
//         $json = @file_get_contents($url);
//         if (!$json) continue;

//         $data = json_decode($json, true);
//         if (empty($data['event'])) continue;

//         foreach ($data['event'] as $e) {

//             $key = $e['idEvent'] ?? md5(
//                 ($e['dateEvent'] ?? '') .
//                 ($e['strHomeTeam'] ?? '') .
//                 ($e['strAwayTeam'] ?? '')
//             );

//             if (isset($seen[$key])) continue;

//             if ($e['intHomeScore'] === null || $e['intAwayScore'] === null) continue;

//             $matches[] = $e;
//             $seen[$key] = true;
//         }
//     }

//     // -----------------------------
//     // Compute football statistics
//     // -----------------------------
//     $goalsFor = $goalsAgainst = $games = 0;
//     $homeGames = $awayGames = 0;
//     $homeWins = $awayWins = 0;

//     foreach ($matches as $m) {

//         if ($m['strHomeTeam'] === $teamName) {
//             $games++;
//             $homeGames++;
//             $goalsFor     += (int)$m['intHomeScore'];
//             $goalsAgainst += (int)$m['intAwayScore'];
//             if ($m['intHomeScore'] > $m['intAwayScore']) $homeWins++;
//         }

//         if ($m['strAwayTeam'] === $teamName) {
//             $games++;
//             $awayGames++;
//             $goalsFor     += (int)$m['intAwayScore'];
//             $goalsAgainst += (int)$m['intHomeScore'];
//             if ($m['intAwayScore'] > $m['intHomeScore']) $awayWins++;
//         }
//     }

//     return [
//         "goals_scored_avg"   => $games ? round($goalsFor / $games, 2) : 0,
//         "goals_conceded_avg" => $games ? round($goalsAgainst / $games, 2) : 0,
//         "home_win_rate"      => $homeGames ? round(($homeWins / $homeGames) * 100, 2) : 0,
//         "away_win_rate"      => $awayGames ? round(($awayWins / $awayGames) * 100, 2) : 0
//     ];
// }

// // ==========================================
// // GET LAST 10 H2H RESULTS (FOOTBALL)
// // USING searchevents.php
// // ==========================================
// function getLast10H2HResultsWithDate($homeTeamName, $awayTeamName, $apiKey, $seasons) {

//     $allMatches = [];
//     $seenKeys   = [];

//     // Search both directions
//     $pairs = [
//         [$homeTeamName, $awayTeamName],
//         [$awayTeamName, $homeTeamName]
//     ];

//     foreach ($pairs as [$home, $away]) {

//         // Base search
//         $urls = [
//             "https://www.thesportsdb.com/api/v1/json/$apiKey/searchevents.php?e=" . urlencode("$home vs $away")
//         ];

//         // Season searches
//         foreach ($seasons as $season) {
//             $urls[] =
//                 "https://www.thesportsdb.com/api/v1/json/$apiKey/searchevents.php?e="
//                 . urlencode("$home vs $away") . "&s=$season";
//         }

//         foreach ($urls as $url) {
//             $json = @file_get_contents($url);
//             if (!$json) continue;

//             $data = json_decode($json, true);
//             if (empty($data['event'])) continue;

//             foreach ($data['event'] as $e) {

//                 // Skip unfinished matches
//                 if ($e['intHomeScore'] === null || $e['intAwayScore'] === null) continue;

//                 $key = $e['idEvent'] ?? md5(
//                     ($e['dateEvent'] ?? '') .
//                     ($e['strHomeTeam'] ?? '') .
//                     ($e['strAwayTeam'] ?? '')
//                 );

//                 if (isset($seenKeys[$key])) continue;

//                 $allMatches[] = [
//                     "date"        => $e['dateEvent'] ?? null,
//                     "home_team"   => $e['strHomeTeam'] ?? null,
//                     "away_team"   => $e['strAwayTeam'] ?? null,
//                     "home_score"  => (int)$e['intHomeScore'],
//                     "away_score"  => (int)$e['intAwayScore'],
//                     "league"      => $e['strLeague'] ?? null,
//                     "season"      => $e['strSeason'] ?? null
//                 ];

//                 $seenKeys[$key] = true;
//             }
//         }
//     }

//     // Sort by most recent
//     usort($allMatches, fn($a, $b) =>
//         strtotime($b['date'] ?? '1970-01-01') - strtotime($a['date'] ?? '1970-01-01')
//     );

//     return array_slice($allMatches, 0, 10);
// }

// // ==========================================
// // GET RECENT FORM (LAST 5 MATCHES)
// // homeOrAway not needed here, just teamName
// // ==========================================
// function getRecentForm($teamName, $apiKey, $seasons) {

//     $matches = [];
//     $seen    = [];

//     // Build all URLs to fetch
//     $urls = [
//         "https://www.thesportsdb.com/api/v1/json/$apiKey/searchevents.php?e=" . urlencode($teamName)
//     ];

//     foreach ($seasons as $season) {
//         $urls[] = "https://www.thesportsdb.com/api/v1/json/$apiKey/searchevents.php?e="
//             . urlencode($teamName) . "&s=$season";
//     }

//     foreach ($urls as $url) {
//         $json = @file_get_contents($url);
//         if (!$json) continue;

//         $data = json_decode($json, true);
//         if (empty($data['event'])) continue;

//         foreach ($data['event'] as $e) {

//             if ($e['intHomeScore'] === null || $e['intAwayScore'] === null) continue;

//             $isHome = strcasecmp($e['strHomeTeam'], $teamName) === 0;
//             $isAway = strcasecmp($e['strAwayTeam'], $teamName) === 0;

//             // Skip if team not involved
//             if (!$isHome && !$isAway) continue;

//             $key = $e['idEvent'] ?? md5(
//                 ($e['dateEvent'] ?? '') .
//                 ($e['strHomeTeam'] ?? '') .
//                 ($e['strAwayTeam'] ?? '')
//             );

//             if (isset($seen[$key])) continue;
//             $seen[$key] = true;

//             $teamScore = $isHome ? (int)$e['intHomeScore'] : (int)$e['intAwayScore'];
//             $oppScore  = $isHome ? (int)$e['intAwayScore'] : (int)$e['intHomeScore'];

//             $matches[] = [
//                 "date"       => $e['dateEvent'],
//                 "team_score" => $teamScore,
//                 "opp_score"  => $oppScore,
//                 "result"     => $teamScore > $oppScore ? "W" : ($teamScore < $oppScore ? "L" : "D")
//             ];
//         }
//     }

//     // Sort newest first
//     usort($matches, fn($a, $b) =>
//         strtotime($b['date'] ?? '1970-01-01') - strtotime($a['date'] ?? '1970-01-01')
//     );

//     $last5 = array_slice($matches, 0, 5);

//     return [
//         "last_5_matches" => array_column($last5, 'result'),
//         "goals_scored"   => array_column($last5, 'team_score'),
//         "goals_conceded" => array_column($last5, 'opp_score')
//     ];
// }


// // ==========================================
// // GET HOME / AWAY STATS (FOOTBALL)
// // homeOrAway = "home" or "away"
// // ==========================================
// function getHomeAwayStats($teamName, $apiKey, $seasons, $homeOrAway = "home") {

//     $wins = $draws = $losses = 0;
//     $scored = $conceded = 0;
//     $seen = [];

//     $urls = [
//         "https://www.thesportsdb.com/api/v1/json/$apiKey/searchevents.php?e=" . urlencode($teamName)
//     ];

//     foreach ($seasons as $season) {
//         $urls[] =
//             "https://www.thesportsdb.com/api/v1/json/$apiKey/searchevents.php?e="
//             . urlencode($teamName) . "&s=$season";
//     }

//     foreach ($urls as $url) {

//         $json = @file_get_contents($url);
//         if (!$json) continue;

//         $data = json_decode($json, true);
//         if (empty($data['event'])) continue;

//         foreach ($data['event'] as $e) {

//             if ($e['intHomeScore'] === null || $e['intAwayScore'] === null) continue;

//             $isHomeTeam = strcasecmp($e['strHomeTeam'], $teamName) === 0;
//             $isAwayTeam = strcasecmp($e['strAwayTeam'], $teamName) === 0;

//             if ($homeOrAway === "home" && !$isHomeTeam) continue;
//             if ($homeOrAway === "away" && !$isAwayTeam) continue;

//             $key = $e['idEvent'] ?? md5(
//                 ($e['dateEvent'] ?? '') .
//                 ($e['strHomeTeam'] ?? '') .
//                 ($e['strAwayTeam'] ?? '')
//             );

//             if (isset($seen[$key])) continue;
//             $seen[$key] = true;

//             // Scores depending on home/away
//             if ($homeOrAway === "home") {
//                 $hs = (int)$e['intHomeScore'];
//                 $as = (int)$e['intAwayScore'];
//             } else {
//                 $hs = (int)$e['intAwayScore'];
//                 $as = (int)$e['intHomeScore'];
//             }

//             $scored += $hs;
//             $conceded += $as;

//             if ($hs > $as) $wins++;
//             elseif ($hs == $as) $draws++;
//             else $losses++;
//         }
//     }

//     $games = $wins + $draws + $losses;

//     return [
//         "wins" => $wins,
//         "draws" => $draws,
//         "losses" => $losses,
//         "goals_scored_avg" => $games ? round($scored / $games, 2) : 0,
//         "goals_conceded_avg" => $games ? round($conceded / $games, 2) : 0
//     ];
// }



// // ================================
// // LOAD WEEKLY FOOTBALL MATCHES
// // ================================
// $today = date('Y-m-d');
// $refreshWeekly = false;

// // If file does not exist or is empty → refresh
// if (!file_exists($weeklyMatchesFile) || empty(trim(file_get_contents($weeklyMatchesFile)))) {
//     $refreshWeekly = true;
// } else {

//     $weeklyMatchesData = json_decode(file_get_contents($weeklyMatchesFile), true);
//     $allMatches = $weeklyMatchesData['Football'] ?? [];

//     $hasToday = false;

//     foreach ($allMatches as $m) {
//         if (!empty($m['date']) && substr($m['date'], 0, 10) === $today) {
//             $hasToday = true;
//             break;
//         }
//     }

//     // Refresh if no matches or today missing
//     if (!$allMatches || !$hasToday) {
//         $refreshWeekly = true;
//     }
// }

// // Refresh weekly matches if needed
// if ($refreshWeekly) {
//     include __DIR__ . '/weekmatch_football.php';
//     $weeklyMatchesData = json_decode(file_get_contents($weeklyMatchesFile), true);
// }

// // Final validation
// $allMatches = $weeklyMatchesData['Football'] ?? [];

// if (!$allMatches) {
//     echo json_encode([
//         "message" => "No weekly football matches found"
//     ], JSON_PRETTY_PRINT);
//     exit;
// }


// // ================================
// // LOAD STATE & DATA (WEEK-AWARE | FOOTBALL)
// // ================================
// $now = new DateTime();

// // Use Sunday as football week boundary
// $currentWeekSignature = (clone $now)
//     ->modify('sunday this week')
//     ->format('Y-m-d');

// // -----------------------------
// // Load state safely
// // -----------------------------
// $state = [];

// if (file_exists($stateFile)) {
//     $state = json_decode(file_get_contents($stateFile), true);
// }

// // Initialize if corrupted
// if (!is_array($state)) {
//     $state = [];
// }

// // -----------------------------
// // Detect new week
// // -----------------------------
// $storedWeekSignature = $state['week_signature'] ?? null;

// if ($storedWeekSignature !== $currentWeekSignature) {

//     // 🔥 NEW FOOTBALL WEEK → RESET EVERYTHING
//     $state = [
//         'week_signature' => $currentWeekSignature,
//         'processed_ids'  => []
//     ];

//     $processedData = [];

//     file_put_contents($stateFile, json_encode($state, JSON_PRETTY_PRINT));
//     file_put_contents($processedFile, json_encode([], JSON_PRETTY_PRINT));

// } else {

//     // Same week → load processed matches
//     if (file_exists($processedFile)) {
//         $processedData = json_decode(file_get_contents($processedFile), true);
//     } else {
//         $processedData = [];
//     }

//     // Safety fallback
//     if (!is_array($processedData)) {
//         $processedData = [];
//     }
// }

// // ================================
// // PROCESS MATCHES (TEMP ONLY, NO COMMIT | FOOTBALL)
// // ================================

// $processedCount = count($processedData);
// $nextBatch      = array_slice($allMatches, $processedCount, $batchSize);
// $totalMatches   = count($allMatches);

// $processedBatch      = [];
// $tempProcessedData   = [];
// $tempProcessedIds    = [];
// $missingDataPerBatch = [];

// foreach ($nextBatch as $m) {

//     if (empty($m['eventID']) || in_array($m['eventID'], $state['processed_ids'])) {
//         continue;
//     }

//     // -----------------------------
//     // LOAD SEASON EVENTS (FOOTBALL)
//     // -----------------------------
//     $events  = [];
//     $seasons = ["2025-2026","2024-2025","2023-2024","2022-2023","2021-2022","2020-2021"];

//     foreach ($seasons as $s) {
//         $seasonData = fetchUrlWithRetry("{$apiBase}eventsseason.php?id={$m['leagueId']}&s=$s");
//         if (!empty($seasonData['events'])) {
//             $events = array_merge($events, $seasonData['events']);
//         }
//     }

//     // Safety: skip if no history at all
//     if (!$events) {
//         continue;
//     }

//     // -----------------------------
//     // PRE-COMPUTE STATS (PER TEAM)
//     // -----------------------------
//     $homeName = $m['home']['team'] ?? '';
//     $awayName = $m['away']['team'] ?? '';
//     $homeId = $m['home']['teamId'] ?? '';
//     $awayId = $m['away']['teamId'] ?? '';

//     $seasons = ["2025-2026","2024-2025","2023-2024","2022-2023","2021-2022","2020-2021"];
//     $apiKey  = "893077"; // your TheSportsDB key

//     $homeStats = getTeamStats($homeName, $apiKey, $seasons);
//     $awayStats = getTeamStats($awayName, $apiKey, $seasons);


//     // ================================
//     // FULL MATCH DATA (FOOTBALL)
//     // ================================

//     $matchData = [
//         "processed_signature" => uniqid("match_", true),
//         "league" => "Football",
//         "match_fixture" => [
//             "date" => $m['date'] ?? null,
//             "home_team" => $m['home']['team'] ?? "Unknown",
//             "away_team" => $m['away']['team'] ?? "Unknown",
//             "league_name" => $m['league'] ?? "Unknown",
//             "league_id" => $m['leagueId'] ?? null,
//             "season" => $m['season'] ?? "Unknown",
//             "status" => mapStatus($m['status'] ?? "NS", $m['status'] ?? "NS"),

//             "venue" => [
//                 "name" => $m['venue'] ?? "Unknown",
//                 "home_team_advantage" => true,
//                 "pitch_type" => "grass"
//             ],

//             // -----------------------------
//             // FORM & PERFORMANCE
//             // -----------------------------
//             "home_last_10_results" => getLast10Results($m['home']['team'], $tsdbApiKey, $seasons),
//             "away_last_10_results" => getLast10Results($m['away']['team'], $tsdbApiKey, $seasons),

//             "home_goals_scored_avg"   => $homeStats['goals_scored_avg'],
//             "home_goals_conceded_avg" => $homeStats['goals_conceded_avg'],
//             "away_goals_scored_avg"   => $awayStats['goals_scored_avg'],
//             "away_goals_conceded_avg" => $awayStats['goals_conceded_avg'],

//             "home_home_win_rate" => $homeStats['home_win_rate'],
//             "away_away_win_rate" => $awayStats['away_win_rate'],

//             // -----------------------------
//             // H2H & RECENT FORM (FOOTBALL)
//             // -----------------------------
//             "last_10_h2h_results" => getLast10H2HResultsWithDate(
//                 $homeName,
//                 $awayName,
//                 $apiKey,
//                 $seasons
//             ),

//             "home_recent_form" => getRecentForm($homeName, $apiKey, $seasons),
//             "away_recent_form" => getRecentForm($awayName, $apiKey, $seasons),

//             "home_home_stats" => getHomeAwayStats($homeName, $apiKey, $seasons),
//             "away_away_stats" => getHomeAwayStats($awayName, $apiKey, $seasons)
//         ]
//     ];

//     // ================================
//     // COLLECT MISSING DATA (FOR UI / AI)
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
//             "teamId" => $m['home']['teamId'] ?? "",
//             "player" => ["name" => $m['home']['player']['name'] ?? ""]
//         ],
//         "away" => [
//             "team" => $m['away']['team'] ?? "",
//             "logo" => $m['away']['logo'] ?? "",
//             "teamId" => $m['away']['teamId'] ?? "",
//             "player" => ["name" => $m['away']['player']['name'] ?? ""]
//         ],
//         "score" => [
//             "home" => $m['score']['home'] ?? "",
//             "away" => $m['score']['away'] ?? ""
//         ]
//     ];

//     // 🔴 TEMP ONLY — WAIT FOR AI
//     $processedBatch[]    = $matchData;
//     $tempProcessedData[] = $matchData;
//     $tempProcessedIds[]  = $m['eventID'];
// }


// // // ================================
// // // AI PREDICTION
// // // ================================

// // file_put_contents("A1.json", json_encode($processedBatch, JSON_PRETTY_PRINT)); 
// $aiPredictions = runAIPrediction($sportKey, $processedBatch, $missingDataPerBatch);

// // ================================
// // COMMIT ONLY IF AI SUCCEEDS
// // ================================
// if (!empty($aiPredictions)) {
//     $processedData = array_merge($processedData, $tempProcessedData);
//     $state['processed_ids'] = array_merge($state['processed_ids'], $tempProcessedIds);

//     file_put_contents($processedFile, json_encode($processedData, JSON_PRETTY_PRINT));
//     file_put_contents($stateFile, json_encode($state, JSON_PRETTY_PRINT));
// }

// // ================================
// // RESPONSE
// // ================================
// echo json_encode([
//     "message" => empty($aiPredictions)
//         ? "AI returned empty results — batch not committed"
//         : "Batch processed successfully with AI predictions",
//     "batch_size" => count($processedBatch),
//     "total_matches" => $totalMatches,
//     "processed_so_far" => empty($aiPredictions)
//         ? $processedCount
//         : count($processedData),
//     "ai_predictions" => $aiPredictions,
// ], JSON_PRETTY_PRINT);

