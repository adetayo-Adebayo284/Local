<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

// =======================================================
// THESPORTSDB FOOTBALL API (WEEKLY MATCHES + SCORE SYNC)
// PHP 7.4+ | PRODUCTION READY
// =======================================================
// // -------------- COMPLETED FOR  FOOTBALL ---------------------

// THESPORTSDB FOOTBALL API TESTING
set_time_limit(0);
ignore_user_abort(true);

ini_set('display_errors', 0);
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/cron_error.log');
error_reporting(E_ALL);

$tsdbApiKey = "893077";

/* --------------------------------------------------
   HELPER FUNCTIONS
-------------------------------------------------- */

function tsdbRequest($url) {
    $response = file_get_contents($url);
    return json_decode($response, true);
}

function getWeekRange($date) {
    $ts = strtotime($date);
    $start = date('Y-m-d', strtotime('last sunday', $ts));
    if (date('w', $ts) == 0) $start = date('Y-m-d', $ts);
    $end = date('Y-m-d', strtotime($start . ' +6 days'));
    return [$start, $end];
}

function loadAndNormalizeJson(string $file): array
{
    if (!file_exists($file)) {
        return [];
    }

    $lines = file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    $result = [];

    foreach ($lines as $line) {
        $decoded = json_decode(trim($line), true);
        if (!is_array($decoded)) continue;

        foreach ($decoded as $sport => $items) {
            if (!isset($result[$sport])) {
                $result[$sport] = [];
            }
            if (is_array($items)) {
                $result[$sport] = array_merge($result[$sport], $items);
            }
        }
    }

    return $result;
}

function syncFootballScores(
    $matchesFile = 'matches.json',
    $weekMatchesFile = 'weekmatch_football.json'
) {
    // ❌ Fail only if files are missing
    if (!file_exists($matchesFile) || !file_exists($weekMatchesFile)) {
        return false;
    }

    // weekmatch_football.json IS valid JSON
    $weekData = json_decode(file_get_contents($weekMatchesFile), true);

    // ✅ No football data yet = success
    if (empty($weekData['Football'])) {
        return true;
    }

    // Index week matches by eventID
    $weekIndex = [];
    foreach ($weekData['Football'] as $weekMatch) {
        if (!empty($weekMatch['eventID'])) {
            $weekIndex[$weekMatch['eventID']] = $weekMatch;
        }
    }

    // Read matches.json line-by-line (NDJSON)
    $lines = file($matchesFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    $updatedLines = [];

    foreach ($lines as $line) {

        $row = json_decode($line, true);
        if (!$row) {
            // Keep broken or non-json lines untouched
            $updatedLines[] = $line;
            continue;
        }

        // Only update Football blocks
        if (isset($row['Football'])) {

            foreach ($row['Football'] as &$match) {
                $eventID = $match['eventID'] ?? null;

                if ($eventID && isset($weekIndex[$eventID])) {
                    $weekMatch = $weekIndex[$eventID];

                    // ✅ Update score
                    if (isset($weekMatch['score'])) {
                        $match['score']['home'] = $weekMatch['score']['home'] ?? null;
                        $match['score']['away'] = $weekMatch['score']['away'] ?? null;
                    }

                    // ✅ Update status
                    if (!empty($weekMatch['status'])) {
                        $match['status'] = $weekMatch['status'];
                    }
                }
            }
            unset($match);
        }

        // Re-encode exactly like your file expects
        $updatedLines[] = json_encode(
            $row,
            JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE
        );
    }

    // Rewrite file in the SAME NDJSON format
    file_put_contents(
        $matchesFile,
        implode(PHP_EOL, $updatedLines) . PHP_EOL,
        LOCK_EX
    );

    return true; // ✅ success if code ran
}



/* -------------- REQUIRED FUNCTIONS -------------- */

function getSingleTeamPlayer($teamId) {
    global $tsdbApiKey;

    if (!$teamId) return ["name" => "", "image" => ""];

    // ✅ CORRECT ENDPOINT
    $url = "https://www.thesportsdb.com/api/v1/json/$tsdbApiKey/lookup_all_players.php?id=$teamId";
    $data = tsdbRequest($url);

    if (isset($data['player']) && count($data['player']) > 0) {
        $p = $data['player'][0];
        return [
            "name" => $p['strPlayer'] ?? "",
            "image" => $p['strCutout'] ?? $p['strThumb'] ?? ""
        ];
    }

    return ["name" => "", "image" => ""];
}

/* --------------------------------------------------
   STATUS MAPPING (FOOTBALL)
-------------------------------------------------- */

function mapStatuss($status, $default) {
    $status = strtoupper(trim($status));

    $map = [
        // Upcoming
        "NS"        => "Not Started",
        "TBA"       => "Upcoming",
        "SCHEDULED"=> "Scheduled",

        // Live
        "1H" => "1st Half",
        "HT" => "Half Time",
        "2H" => "2nd Half",
        "ET" => "Extra Time",
        "PEN" => "Penalties",

        // Finished
        "FT"       => "Finished",
        "AET"      => "Finished",
        "FINISHED" => "Finished",

        // Postponed / Cancelled
        "PST"  => "Postponed",
        "CANC" => "Cancelled",
        "SUSP" => "Suspended",
    ];

    return $map[$status] ?? $default;
}

/* --------------------------------------------------
   GET WEEKLY FOOTBALL MATCHES (PREDICTION-GRADE)
-------------------------------------------------- */

function getWeeklyMatches($date) {
    global $tsdbApiKey;

    /**
     * 🎯 PROFESSIONAL, PREDICTION-SAFE LEAGUES
     * - High data quality
     * - Stable competition structure
     * - Suitable for AI / betting models
     */
    $allowedLeagues = [

        // 🇬🇧 England
        "Premier League",
        "English Premier League",
        "EFL Championship",

        // 🇪🇸 Spain
        "La Liga",
        "Segunda Division",

        // 🇮🇹 Italy
        "Serie A",
        "Serie B",

        // 🇩🇪 Germany
        "Bundesliga",
        "2. Bundesliga",

        // 🇫🇷 France
        "Ligue 1",
        "Ligue 2",

        // 🇳🇱 Netherlands
        "Eredivisie",

        // 🇵🇹 Portugal
        "Primeira Liga",

        // 🇧🇪 Belgium
        "Belgian Pro League",

        // 🇹🇷 Turkey
        "Turkish Super Lig",

        // 🇸🇦 Saudi Arabia
        "Saudi Pro League",

        // 🇺🇸 USA
        "Major League Soccer",
        "MLS",

        // 🌍 Africa (Top Tier)
        "CAF Champions League",

        // 🌍 Europe (MAIN ROUNDS ONLY)
        "UEFA Champions League",
        "UEFA Europa League",
        "UEFA Europa Conference League",

        // 🌐 International (Stable only)
        "FIFA World Cup",
        "UEFA European Championship"
    ];

    list($startDate, $endDate) = getWeekRange($date);
    $allMatches = [];
    $current = $startDate;

    while (strtotime($current) <= strtotime($endDate)) {

        $dayUrl = "https://www.thesportsdb.com/api/v1/json/$tsdbApiKey/eventsday.php?d=$current&s=Soccer";
        $dayData = tsdbRequest($dayUrl);

        if (!empty($dayData['events'])) {

            foreach ($dayData['events'] as $match) {

                $leagueName = trim($match["strLeague"] ?? "");

                /* --------------------------------------------------
                   SMART LEAGUE FILTER (FUZZY MATCH)
                -------------------------------------------------- */

                $allowed = false;
                foreach ($allowedLeagues as $allowedLeague) {
                    if (stripos($leagueName, $allowedLeague) !== false) {
                        $allowed = true;
                        break;
                    }
                }

                if (!$allowed) continue;

                /* --------------------------------------------------
                   OPTIONAL HARD FILTERS (RECOMMENDED)
                -------------------------------------------------- */

                // Skip friendlies
                if (stripos($leagueName, 'friendly') !== false) continue;

                // Skip youth / women / reserves
                if (
                    stripos($leagueName, 'U21') !== false ||
                    stripos($leagueName, 'U19') !== false ||
                    stripos($leagueName, 'Youth') !== false ||
                    stripos($leagueName, 'Women') !== false ||
                    stripos($leagueName, 'Reserve') !== false
                ) {
                    continue;
                }

                /* --------------------------------------------------
                   SAVE MATCH
                -------------------------------------------------- */

                $allMatches[] = [
                    "strSport" => "Football",
                    "id" => $match["idEvent"],
                    "league" => $leagueName,
                    "leagueId" => $match["idLeague"] ?? "",
                    "season" => $match["strSeason"] ?? "",
                    "leagueLogo" => $match["strLeagueBadge"] ?? "",
                    "status" => mapStatuss(
                        $match["strStatus"] ?? "",
                        $match["strStatus"] ?? ""
                    ),
                    "date" => trim(
                        ($match["dateEvent"] ?? "") . " " . ($match["strTime"] ?? "")
                    ),
                    "venue" => $match["strVenue"] ?? "",
                    "strVideo" => $match["strVideo"] ?? "",
                    "home" => [
                        "team" => $match["strHomeTeam"] ?? "",
                        "logo" => $match["strHomeTeamBadge"] ?? "",
                        "teamId" => $match["idHomeTeam"] ?? ""
                    ],
                    "away" => [
                        "team" => $match["strAwayTeam"] ?? "",
                        "logo" => $match["strAwayTeamBadge"] ?? "",
                        "teamId" => $match["idAwayTeam"] ?? ""
                    ],
                    "score" => [
                        "home" => $match["intHomeScore"] ?? null,
                        "away" => $match["intAwayScore"] ?? null
                    ],
                    "eventID" => $match["idEvent"]
                ];
            }
        }

        $current = date('Y-m-d', strtotime($current . ' +1 day'));
    }

    return [
        "Football" => $allMatches
    ];
}


/* --------------------------------------------------
   EXECUTE + SAVE FILE
-------------------------------------------------- */

$userDate = isset($_GET['date']) ? $_GET['date'] : date('Y-m-d');

$result = getWeeklyMatches($userDate);

$jsonOutput = json_encode(
    $result,
    JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE
);

file_put_contents("weekmatch_football.json", $jsonOutput);
if(syncFootballScores())
{
    echo "Week match basketball sync successful";
} else {
    echo "Week match basketball sync failed";
};
exit(0);
// ------------ COMPLETED FOR FOOTBALL ---------------------
