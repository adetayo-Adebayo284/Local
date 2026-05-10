<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");


// // THESPORTSDB SOCCER API

// $tsdbApiKey = "123";

// /* --------------------------------------------------
//    HELPER FUNCTIONS
// -------------------------------------------------- */

// function tsdbRequest($url) {
//     $response = file_get_contents($url);
//     return json_decode($response, true);
// }

// function getWeekRange($date) {
//     $ts = strtotime($date);
//     $start = date('Y-m-d', strtotime('last sunday', $ts));
//     if (date('w', $ts) == 0) $start = date('Y-m-d', $ts);
//     $end = date('Y-m-d', strtotime($start . ' +6 days'));
//     return [$start, $end];
// }

// /* -------------- REQUIRED FUNCTIONS -------------- */

// function getSingleTeamPlayer($teamId) {
//     /**
//      * keeping this for paid version
//      **/

//     global $tsdbApiKey;
//     if (!$teamId) return ["name" => "", "image" => ""];

//     $url = "https://www.thesportsdb.com/api/v1/json/$tsdbApiKey/lookupplayers.php?id=$teamId";
//     $data = tsdbRequest($url);

//     if (isset($data['player']) && count($data['player']) > 0) {
//         $p = $data['player'][0];
//         return [
//             "name" => $p['strPlayer'] ?? "",
//             "image" => $p['strCutout'] ?? $p['strThumb'] ?? ""
//         ];
//     }

//     return ["name" => "", "image" => ""];
// }

// function mapStatus($status, $default) {
//     $status = strtoupper(trim($status));

//     $map = [
//         // Upcoming / not started
//         "NS"      => "Not Started",
//         "TBA"     => "upcoming",
//         "SCHEDULED" => "upcoming",
//         "Not Started" => "upcoming",
//         "TBD"     => "To Be Decided",
//         "PRE"     => "Pre-Match",
//         "upcoming"    => "Not Started",       // Not Started

//         // Live / in progress
//         "1H"      => "First Half",
//         "HT"      => "Halftime",
//         "2H"      => "Second Half",
//         "ET"      => "Extra Time",
//         "BT"      => "Break Time",
//         "PEN"     => "Penalty Shootout",

//         // Finished
//         "FT"      => "Full Time",
//         "AET"     => "After Extra Time",
//         "FT_PEN"  => "Full Time after Penalty",
//         "Match Finished" => "Match Finished",

//         // Suspended / postponed
//         "PST"     => "Postponed",
//         "SUSP"    => "Suspended",
//         "INT"     => "Interrupted",

//         // Abandoned / cancelled / awarded
//         "ABD"     => "Abandoned",
//         "CANC"    => "Cancelled",
//         "AWD"     => "Awarded",
//         "WO"      => "Walkover",
//     ];

//     // Fallback for unknown status
//     return $map[$status] ?? $default;
// }


// /* --------------------------------------------------
//    GET WEEKLY MATCHES AND FORMAT THEM
// -------------------------------------------------- */

// function getWeeklyMatches($date) {
//     global $tsdbApiKey;

//     list($startDate, $endDate) = getWeekRange($date);
//     $allMatches = [];

//     $current = $startDate;
//     while (strtotime($current) <= strtotime($endDate)) {

//         $dayUrl = "https://www.thesportsdb.com/api/v1/json/$tsdbApiKey/eventsday.php?d=$current&s=Soccer";
//         $dayData = tsdbRequest($dayUrl);

//         if (!empty($dayData['events'])) {

//             foreach ($dayData['events'] as $match) {

//                 $leagueId = $match["idLeague"] ?? "";
//                 $leagueName = $match["strLeague"] ?? "";
//                 $homeTeamId = $match["idHomeTeam"] ?? "";
//                 $awayTeamId = $match["idAwayTeam"] ?? "";

//                 $homePlayer = getSingleTeamPlayer($homeTeamId);
//                 $awayPlayer = getSingleTeamPlayer($awayTeamId);

//                 $allMatches[] = [
//                     "id" => $match["idEvent"],
//                     "league" => $leagueName,
//                     "leagueLogo" => $match["strLeagueBadge"] ?? "",
//                     "status" => mapStatus($match["strStatus"], $match["strStatus"]),
//                     "date" => ($match["dateEvent"] ?? "") . " " . ($match["strTime"] ?? ""),
//                     "stadium" => $match["strVenue"] ?? "",
//                     "home" => [
//                         "team" => $match["strHomeTeam"],
//                         "logo" => $match["strHomeTeamBadge"] ?? "",
//                         "teamId" => $homeTeamId,   // ✅ added teamId
//                         "player" => $homePlayer
//                     ],
//                     "away" => [
//                         "team" => $match["strAwayTeam"],
//                         "logo" => $match["strAwayTeamBadge"] ?? "",
//                         "teamId" => $awayTeamId,   // ✅ added teamId
//                         "player" => $awayPlayer
//                     ],
//                     "score" => [
//                         "home" => $match["intHomeScore"] ?? "",
//                         "away" => $match["intAwayScore"] ?? ""
//                     ],
//                     "videoId" => $match['strVideo'] ?? "",
//                     "eventID" => $match["idEvent"],
//                     "leagueID" => $leagueId
//                 ];
//             }
//         }

//         $current = date('Y-m-d', strtotime($current . ' +1 day'));
//     }

//     return [
//         "Football" => $allMatches
//     ];
// }

// /* --------------------------------------------------
//    EXECUTE + SAVE FILE
// -------------------------------------------------- */

// $userDate =  isset($_GET['date']) ? $_GET['date'] : date('Y-m-d'); // '2025-11-29';

// $result = getWeeklyMatches($userDate);

// $jsonOutput = json_encode($result, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

// file_put_contents("weekmatch.json", $jsonOutput);

// header('Content-Type: application/json; charset=utf-8');
// echo $jsonOutput;





// // im using this ---------------------

// // THESPORTSDB BASKETBALL API TESTING
// set_time_limit(0);
// $tsdbApiKey = "893077";

// /* --------------------------------------------------
//    HELPER FUNCTIONS
// -------------------------------------------------- */

// function tsdbRequest($url) {
//     $response = file_get_contents($url);
//     return json_decode($response, true);
// }

// function getWeekRange($date) {
//     $ts = strtotime($date);
//     $start = date('Y-m-d', strtotime('last sunday', $ts));
//     if (date('w', $ts) == 0) $start = date('Y-m-d', $ts);
//     $end = date('Y-m-d', strtotime($start . ' +6 days'));
//     return [$start, $end];
// }


// function syncBasketballScores(
//     $matchesFile = 'matches.json',
//     $weekMatchesFile = 'weekmatch_basketball.json'
// ) {
//     if (!file_exists($matchesFile) || !file_exists($weekMatchesFile)) {
//         return false;
//     }

//     $matchesData = json_decode(file_get_contents($matchesFile), true);
//     $weekData    = json_decode(file_get_contents($weekMatchesFile), true);

//     if (
//         !isset($matchesData['Basketball']) ||
//         !isset($weekData['Basketball'])
//     ) {
//         return false;
//     }

//     // Index week matches by eventID for fast lookup
//     $weekIndex = [];
//     foreach ($weekData['Basketball'] as $weekMatch) {
//         if (!empty($weekMatch['eventID'])) {
//             $weekIndex[$weekMatch['eventID']] = $weekMatch;
//         }
//     }

//     // Loop through matches.json and update where eventID matches
//     foreach ($matchesData['Basketball'] as &$match) {
//         $eventID = $match['eventID'] ?? null;

//         if ($eventID && isset($weekIndex[$eventID])) {
//             $weekMatch = $weekIndex[$eventID];

//             // Update score
//             if (isset($weekMatch['score'])) {
//                 $match['score']['home'] = (int) ($weekMatch['score']['home'] ?? 0);
//                 $match['score']['away'] = (int) ($weekMatch['score']['away'] ?? 0);
//             }

//             // Update status
//             if (!empty($weekMatch['status'])) {
//                 $match['status'] = $weekMatch['status'];
//             }
//         }
//     }

//     // Save back to matches.json
//     file_put_contents(
//         $matchesFile,
//         json_encode($matchesData, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES)
//     );

//     return true;
// }

// /* -------------- REQUIRED FUNCTIONS -------------- */

// function getSingleTeamPlayer($teamId) {
//     global $tsdbApiKey;

//     if (!$teamId) return ["name" => "", "image" => ""];

//     // ✅ CORRECT ENDPOINT
//     $url = "https://www.thesportsdb.com/api/v1/json/$tsdbApiKey/lookup_all_players.php?id=$teamId";
//     $data = tsdbRequest($url);

//     if (isset($data['player']) && count($data['player']) > 0) {
//         $p = $data['player'][0];
//         return [
//             "name" => $p['strPlayer'] ?? "",
//             "image" => $p['strCutout'] ?? $p['strThumb'] ?? ""
//         ];
//     }

//     return ["name" => "", "image" => ""];
// }

// function mapStatuss($status, $default) {
//     $status = strtoupper(trim($status));

//     $map = [
//         // Upcoming
//         "NS"        => "Not Started",
//         "TBA"       => "Upcoming",
//         "SCHEDULED"=> "Scheduled",

//         // Basketball live states
//         "Q1" => "1st Quarter",
//         "Q2" => "2nd Quarter",
//         "HT" => "Half Time",
//         "Q3" => "3rd Quarter",
//         "Q4" => "4th Quarter",
//         "OT" => "Overtime",

//         // Finished
//         "FT"        => "Finished",
//         "FINISHED"  => "Finished",

//         // Postponed / Cancelled
//         "PST" => "Postponed",
//         "CANC"=> "Cancelled",
//         "SUSP"=> "Suspended",
//     ];

//     return $map[$status] ?? $default;
// }

// /* --------------------------------------------------
//    GET WEEKLY MATCHES (BASKETBALL)
// -------------------------------------------------- */

// function getWeeklyMatches($date) {
//     global $tsdbApiKey;

//     list($startDate, $endDate) = getWeekRange($date);
//     $allMatches = [];

//     $current = $startDate;
//     while (strtotime($current) <= strtotime($endDate)) {

//         // 🔥 CHANGED TO BASKETBALL
//         $dayUrl = "https://www.thesportsdb.com/api/v1/json/$tsdbApiKey/eventsday.php?d=$current&s=Basketball";
//         $dayData = tsdbRequest($dayUrl);

//         if (!empty($dayData['events'])) {

//             foreach ($dayData['events'] as $match) {

//                 $leagueId = $match["idLeague"] ?? "";
//                 $leagueName = $match["strLeague"] ?? "";

//                 $homeTeamId = $match["idHomeTeam"] ?? "";
//                 $awayTeamId = $match["idAwayTeam"] ?? "";

//                 // $homePlayer = getSingleTeamPlayer($homeTeamId);
//                 // $awayPlayer = getSingleTeamPlayer($awayTeamId);


//                 $allMatches[] = [
//                     "strSport" => $match["strSport"],
//                     "id" => $match["idEvent"],
//                     "league" => $leagueName,
//                     "leagueId" => $leagueId,
//                     "season" => $match["strSeason"] ?? "",
//                     "leagueLogo" => $match["strLeagueBadge"] ?? "",
//                     "status" => mapStatuss($match["strStatus"] ?? "", $match["strStatus"] ?? ""),
//                     "date" => ($match["dateEvent"] ?? "") . " " . ($match["strTime"] ?? ""),
//                     "venue" => $match["strVenue"] ?? "",
//                     "strSurface" => $match["strSurface"] ?? "",
//                     "strVenueType" => $match["strVenueType"] ?? "",
//                     "strVideo" => $match["strVideo"] ?? "",
//                     "home" => [
//                         "team" => $match["strHomeTeam"] ?? "",
//                         "logo" => $match["strHomeTeamBadge"] ?? "",
//                         "homeTeamId" => $homeTeamId,
//                     ],
//                     "away" => [
//                         "team" => $match["strAwayTeam"] ?? "",
//                         "logo" => $match["strAwayTeamBadge"] ?? "",
//                         "awayTeamId" => $awayTeamId,
//                     ],
//                     "score" => [
//                         "home" => $match["intHomeScore"] ?? "",
//                         "away" => $match["intAwayScore"] ?? ""
//                     ],
//                     "eventID" => $match["idEvent"],
//                 ];
//             }
//         }

//         $current = date('Y-m-d', strtotime($current . ' +1 day'));
//     }

//     return [
//         "Basketball" => $allMatches
//     ];
// }

// /* --------------------------------------------------
//    EXECUTE + SAVE FILE
// -------------------------------------------------- */

// $userDate = isset($_GET['date']) ? $_GET['date'] : date('Y-m-d');

// $result = getWeeklyMatches($userDate);

// $jsonOutput = json_encode(
//     $result,
//     JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE
// );

// file_put_contents("weekmatch_basketball.json", $jsonOutput);
// syncBasketballScores();
// // // ---------------------------- im using this --------







// // -------------- COMPLETED FOR  BASKETBALL ---------------------

// THESPORTSDB BASKETBALL API TESTING
set_time_limit(0);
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



function syncBasketballScores(
    $matchesFile = 'matches.json',
    $weekMatchesFile = 'weekmatch_basketball.json'
) {
    if (!file_exists($matchesFile) || !file_exists($weekMatchesFile)) {
        return false;
    }

    // Load weekly basketball data (this one IS valid JSON)
    $weekData = json_decode(file_get_contents($weekMatchesFile), true);

    if (!isset($weekData['Basketball'])) {
        return false;
    }

    // Index week matches by eventID
    $weekIndex = [];
    foreach ($weekData['Basketball'] as $wm) {
        if (!empty($wm['eventID'])) {
            $weekIndex[$wm['eventID']] = $wm;
        }
    }

    // Read matches.json line by line
    $lines = file($matchesFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    $updatedLines = [];

    foreach ($lines as $line) {

        $row = json_decode($line, true);
        if (!$row) {
            // keep corrupted or empty lines untouched
            $updatedLines[] = $line;
            continue;
        }

        // Only update Basketball blocks
        if (isset($row['Basketball'])) {

            foreach ($row['Basketball'] as &$match) {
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
        }

        // Re-encode EXACTLY how you want it
        $updatedLines[] = json_encode(
            $row,
            JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE
        );
    }

    // Rewrite file (same NDJSON format)
    file_put_contents($matchesFile, implode(PHP_EOL, $updatedLines) . PHP_EOL);

    return true;
}




// function syncBasketballScores(
//     $matchesFile = 'matches.json',
//     $weekMatchesFile = 'weekmatch_basketball.json'
// ) {
//     if (!file_exists($matchesFile) || !file_exists($weekMatchesFile)) {
//         return false;
//     }

//     $matchesData = json_decode(file_get_contents($matchesFile), true);
//     $weekData    = json_decode(file_get_contents($weekMatchesFile), true);

//     if (
//         !isset($matchesData['Basketball']) ||
//         !isset($weekData['Basketball'])
//     ) {
//         return false;
//     }

//     // Index week matches by eventID for fast lookup
//     $weekIndex = [];
//     foreach ($weekData['Basketball'] as $weekMatch) {
//         if (!empty($weekMatch['eventID'])) {
//             $weekIndex[$weekMatch['eventID']] = $weekMatch;
//         }
//     }

//     // Loop through matches.json and update where eventID matches
//     foreach ($matchesData['Basketball'] as &$match) {
//         $eventID = $match['eventID'] ?? null;

//         if ($eventID && isset($weekIndex[$eventID])) {
//             $weekMatch = $weekIndex[$eventID];

//             // Update score
//             if (isset($weekMatch['score'])) {
//                 $match['score']['home'] = (int) ($weekMatch['score']['home'] ?? 0);
//                 $match['score']['away'] = (int) ($weekMatch['score']['away'] ?? 0);
//             }

//             // Update status
//             if (!empty($weekMatch['status'])) {
//                 $match['status'] = $weekMatch['status'];
//             }
//         }
//     }

//     // Save back to matches.json
//     file_put_contents(
//         $matchesFile,
//         json_encode($matchesData, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES)
//     );

//     return true;
// }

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

function mapStatuss($status, $default) {
    $status = strtoupper(trim($status));

    $map = [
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
        "SUSP"=> "Suspended",
    ];

    return $map[$status] ?? $default;
}

/* --------------------------------------------------
   GET WEEKLY MATCHES (BASKETBALL)
-------------------------------------------------- */

function getWeeklyMatches($date) {
    global $tsdbApiKey;

    // ✅ Professional basketball leagues only
    $allowedLeagues = [
        "NBA",
        "NBA G League",
        "Spanish Liga ACB",
        "Italian Lega Basket",
        "Australian NBL",
        "German BBL",
        "Greek Basket League",
        "Adriatic ABA League",
        "Turkish Basketball Super League",
        "Israeli Basketball Premier League",
        "VTB United League",
        "Lithuanian LKL",
        "Korean Basketball League",
        "EuroLeague Basketball",
        "EuroCup Basketball",
        "Basketball Champions League",
        "Polish Basketball League",
        "Finnish Korisliiga",
        "Argentine LNB"
    ];

    list($startDate, $endDate) = getWeekRange($date);
    $allMatches = [];

    $current = $startDate;

    while (strtotime($current) <= strtotime($endDate)) {

        // ✅ Use v1 endpoint
        $dayUrl = "https://www.thesportsdb.com/api/v1/json/$tsdbApiKey/eventsday.php?d=$current&s=Basketball";
        $dayData = tsdbRequest($dayUrl);

        if (!empty($dayData['events'])) {

            foreach ($dayData['events'] as $match) {

                $leagueName = $match["strLeague"] ?? "";

                // 🚫 Skip non-professional leagues
                if (!in_array($leagueName, $allowedLeagues, true)) {
                    continue;
                }

                $homeTeamId = $match["idHomeTeam"] ?? "";
                $awayTeamId = $match["idAwayTeam"] ?? "";

                $allMatches[] = [
                    "strSport" => "Basketball",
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
                    "strSurface" => $match["strSurface"] ?? "",
                    "strVenueType" => $match["strVenueType"] ?? "",
                    "strVideo" => $match["strVideo"] ?? "",
                    "home" => [
                        "team" => $match["strHomeTeam"] ?? "",
                        "logo" => $match["strHomeTeamBadge"] ?? "",
                        "homeTeamId" => $homeTeamId
                    ],
                    "away" => [
                        "team" => $match["strAwayTeam"] ?? "",
                        "logo" => $match["strAwayTeamBadge"] ?? "",
                        "awayTeamId" => $awayTeamId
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
        "Basketball" => $allMatches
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

file_put_contents("weekmatch_basketball.json", $jsonOutput);
if(syncBasketballScores()) 
{
    echo "Week match basketball sync successful";
} else {
    echo "Week match basketball sync failed";
};

// ------------ COMPLETED FOR  BASKETBALL ---------------------









// // THESPORTDB TENNIS API TESTIONG

// $tsdbApiKey = "123";

// /* --------------------------------------------------
//    HELPER FUNCTIONS
// -------------------------------------------------- */

// function tsdbRequest($url) {
//     $response = file_get_contents($url);
//     return json_decode($response, true);
// }

// function getWeekRange($date) {
//     $ts = strtotime($date);
//     $start = date('Y-m-d', strtotime('last sunday', $ts));
//     if (date('w', $ts) == 0) $start = date('Y-m-d', $ts);
//     $end = date('Y-m-d', strtotime($start . ' +6 days'));
//     return [$start, $end];
// }

// /* --------------------------------------------------
//    STATUS MAP FOR TENNIS
// -------------------------------------------------- */

// function mapStatus($status, $default) {
//     $status = strtoupper(trim($status));

//     $map = [
//         // Upcoming
//         "NS"         => "Not Started",
//         "SCHEDULED" => "Scheduled",
//         "TBA"        => "Upcoming",

//         // Live
//         "LIVE"       => "In Progress",
//         "IN PLAY"    => "In Progress",

//         // Finished
//         "FT"         => "Finished",
//         "FINISHED"   => "Finished",

//         // Special tennis outcomes
//         "RET"        => "Retired",
//         "WO"         => "Walkover",
//         "ABD"        => "Abandoned",

//         // Delays
//         "PST"        => "Postponed",
//         "CANC"       => "Cancelled"
//     ];

//     return $map[$status] ?? $default;
// }

// /* --------------------------------------------------
//    GET WEEKLY TENNIS MATCHES
// -------------------------------------------------- */

// function getWeeklyMatches($date) {
//     global $tsdbApiKey;

//     list($startDate, $endDate) = getWeekRange($date);
//     $allMatches = [];

//     $current = $startDate;
//     while (strtotime($current) <= strtotime($endDate)) {

//         // 🎾 TENNIS SPORT FILTER
//         $dayUrl = "https://www.thesportsdb.com/api/v1/json/$tsdbApiKey/eventsday.php?d=$current&s=Tennis";
//         $dayData = tsdbRequest($dayUrl);

//         if (!empty($dayData['events'])) {

//             foreach ($dayData['events'] as $match) {

//                 $allMatches[] = [
//                     "id" => $match["idEvent"],
//                     "tournament" => $match["strLeague"] ?? "",
//                     "status" => mapStatus(
//                         $match["strStatus"] ?? "",
//                         $match["strStatus"] ?? ""
//                     ),
//                     "date" => ($match["dateEvent"] ?? "") . " " . ($match["strTime"] ?? ""),
//                     "venue" => $match["strVenue"] ?? "",
//                     "round" => $match["strRound"] ?? "",
//                     "player1" => [
//                         "name" => $match["strHomeTeam"] ?? "",
//                         "score" => $match["intHomeScore"] ?? ""
//                     ],
//                     "player2" => [
//                         "name" => $match["strAwayTeam"] ?? "",
//                         "score" => $match["intAwayScore"] ?? ""
//                     ],
//                     "eventID" => $match["idEvent"],
//                     "leagueID" => $match["idLeague"] ?? ""
//                 ];
//             }
//         }

//         $current = date('Y-m-d', strtotime($current . ' +1 day'));
//     }

//     return [
//         "Tennis" => $allMatches
//     ];
// }

// /* --------------------------------------------------
//    EXECUTE + SAVE FILE
// -------------------------------------------------- */

// $userDate = isset($_GET['date']) ? $_GET['date'] : date('Y-m-d');

// $result = getWeeklyMatches($userDate);

// $jsonOutput = json_encode(
//     $result,
//     JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE
// );

// file_put_contents("weekmatch_tennis.json", $jsonOutput);

// header('Content-Type: application/json; charset=utf-8');
// echo $jsonOutput;



// ini_set('display_errors', 1);
// error_reporting(E_ALL);

// $tsdbApiKey = "123";
// $leagueIdTSDB = "4328"; // EPL

// $tsdbUrl = "https://www.thesportsdb.com/api/v1/json/$tsdbApiKey/eventsnextleague.php?id=$leagueIdTSDB";

// $ch = curl_init($tsdbUrl);
// curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
// $response = curl_exec($ch);
// curl_close($ch);

// $data = json_decode($response, true);

// echo "<pre>";
// print_r($data);
// echo "</pre>";
