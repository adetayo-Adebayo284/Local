<?php

// ============================================
// GETAIPREDICT.php
// GEMINI AI PREDICTION ENGINE
// FUNCTION-ONLY VERSION (CALLABLE)
// ============================================

require_once __DIR__ . '/GETAIPREDICT2.php';

// Increase execution time
set_time_limit(0);

// ------------------------------
// CLOUDFLARE CONFIG
// ------------------------------
$apiKey   = "AIzaSyA_BVxLJJzeFl7wAdcit0hEaIIKImAo6dw";
$endpoint = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

// Output file
$outputFile = "matches.json";
$maxRetries = 1;

// ------------------------------
// UTILITIES (UNCHANGED)
// ------------------------------
function getMaxToken(array $batch, string $prompt = "", int $maxLimit = 7680) {
    $promptTokens = intval(strlen($prompt) / 4);
    $matchTokens  = count($batch) * 2000;
    return min($promptTokens + $matchTokens, $maxLimit);
}

function logError(string $message, string $file = "error.log") {
    file_put_contents($file, "[" . date("Y-m-d H:i:s") . "] $message\n", FILE_APPEND);
}

function formatImageUrl($url) {
    if (!is_string($url)) return "";
    return trim(str_replace(['\\/', '\\'], ['/', ''], stripslashes($url)));
}

function extractJsonArray($text) {
    $text = preg_replace('/^```[a-z]*\s*/im', '', $text);
    $text = preg_replace('/```$/m', '', $text);

    $start = strpos($text, "[");
    $end   = strrpos($text, "]");
    if ($start !== false && $end !== false && $end > $start) {
        $json = substr($text, $start, $end - $start + 1);
        $data = json_decode($json, true);
        if (is_array($data)) return $data;
    }

    $fallback = json_decode($text, true);
    return is_array($fallback) ? $fallback : false;
}

// // ===========================
// //   TIME CONVERSION UTILITY
// // ==========================

function convertKickTime(string $kickStr): string
{
    if (empty($kickStr)) {
        return '';
    }

    try {
        // TheSportsDB dates are UTC
        $utcDate = new DateTime($kickStr, new DateTimeZone('UTC'));

        // Saskatoon, Canada (no DST, always UTC-6)
        // $utcDate->setTimezone(new DateTimeZone('America/Regina'));

        // Nigeria Time (WAT - UTC+1)
        $utcDate->setTimezone(new DateTimeZone('Africa/Lagos'));

        // Same format as input
        return $utcDate->format('Y-m-d H:i:s');

    } catch (Exception $e) {
        return '';
    }
}


function normalizePrediction(array $item, array $missingDataPerBatch): array
{
    $batchKey = $item["id"] ?? null;

    // Fetch API-enriched data if available
    $apiData = ($batchKey && isset($missingDataPerBatch[$batchKey]))
        ? $missingDataPerBatch[$batchKey]
        : [];

    return [
        "signature" =>  "gemini",
        // 🔒 ID (API REAL EVENT ID IF AVAILABLE)
        "id" => $apiData["id"] ?? $item["id"] ?? "",

        // 🔒 LEAGUE INFO
        "league"     => $item["league"] ?? "",
        "leagueID"   => $apiData["leagueID"] ?? $item["leagueID"] ?? "",
        "leagueLogo" => $apiData["leagueLogo"] ?? $item["leagueLogo"] ?? "",

        "strVideo" => $item["strVideo"] ?? "",
        "status"   => $item["status"] ?? "",

        // 🔒 DATE / STADIUM
        "date"    => convertKickTime($apiData["date"] ?? $item["date"] ?? ""),
        "stadium" => $apiData["stadium"] ?? $item["stadium"] ?? "",

        // 🧠 AI FIELDS (UNTOUCHED)
        "prediction"    => $item["prediction"] ?? "No Bet",
        "valueBet"      => $item["valueBet"] ?? "",
        "confidence"    => (int)($item["confidence"] ?? 50),
        "pressureIndex" => $item["pressureIndex"] ?? "Low",
        "riskLevel"     => $item["riskLevel"] ?? "Low",

        // 🔒 HOME TEAM (LOGO + ID FROM API)
        "home" => [
            "team"   => $apiData["home"]["team"] ?? $item["home"]["team"] ?? "",
            "logo"   => $apiData["home"]["logo"] ?? $item["home"]["logo"] ?? "",
            "teamId" => $apiData["home"]["teamId"] ?? $item["home"]["teamId"] ?? ""
        ],

        // 🔒 AWAY TEAM (LOGO + ID FROM API)
        "away" => [
            "team"   => $apiData["away"]["team"] ?? $item["away"]["team"] ?? "",
            "logo"   => $apiData["away"]["logo"] ?? $item["away"]["logo"] ?? "",
            "teamId" => $apiData["away"]["teamId"] ?? $item["away"]["teamId"] ?? ""
        ],

        // 🔒 SCORE (API WINS)
        "score" => [
            "home" => isset($apiData["score"]["home"])
                ? (int)$apiData["score"]["home"]
                : ($item["score"]["home"] ?? null),

            "away" => isset($apiData["score"]["away"])
                ? (int)$apiData["score"]["away"]
                : ($item["score"]["away"] ?? null),
        ],

        // 🔒 EVENT ID (REAL ONE)
        "eventID" => $apiData["id"] ?? $item["eventID"] ?? "",

        // 🧠 EXPECTED GOALS (AI ONLY)
        "expectedGoal" => [
            "home" => (float)($item["expectedGoal"]["home"] ?? 0),
            "away" => (float)($item["expectedGoal"]["away"] ?? 0)
        ]
    ];
}


function appendWeeklyPredictions(
    string $outputFile,
    string $archiveFile,
    string $sportKey,
    array $newPredictions
): void {

    if (empty($newPredictions)) {
        return;
    }

    $now = new DateTime();

    // Sunday → Saturday week range
    $weekStart = (clone $now)->modify('sunday this week')->setTime(0, 0, 0);
    $weekEnd   = (clone $weekStart)->modify('saturday this week')->setTime(23, 59, 59);

    $currentWeekKey =
        $weekStart->format('Ymd') . '_' . $weekEnd->format('Ymd');

    // Detect stored week
    $weekMetaFile = $outputFile . '.week';

    $storedWeek = file_exists($weekMetaFile)
        ? trim(file_get_contents($weekMetaFile))
        : null;

    // Week changed → archive old file
    if ($storedWeek !== $currentWeekKey && file_exists($outputFile)) {

        file_put_contents(
            $archiveFile,
            file_get_contents($outputFile),
            FILE_APPEND | LOCK_EX
        );

        // Reset weekly file
        file_put_contents($outputFile, '', LOCK_EX);
    }

    // Update current week marker
    file_put_contents($weekMetaFile, $currentWeekKey, LOCK_EX);

    // Build JSON LINE (JSONL format)
    $line = json_encode(
        [
            $sportKey => array_values($newPredictions)
        ],
        JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE
    );

    // Append as NEW LINE
    file_put_contents(
        $outputFile,
        $line . PHP_EOL,
        FILE_APPEND | LOCK_EX
    );
}

// // ------------------------------
// // SAFETY FILTER FUNCTION
// // ------------------------------

function preNormalizeSafetyFilter(array $match): array
{
    // Default safety fields
    $match['__forced'] = $match['__forced'] ?? null;

    $prediction = $match['prediction'] ?? '';
    $league     = $match['league'] ?? '';
    $confidence = intval($match['confidence'] ?? 0);

    $expHome = floatval($match['expectedGoal']['home'] ?? 0);
    $expAway = floatval($match['expectedGoal']['away'] ?? 0);

    // ---------------------------
    // BASIC VALIDATION
    // ---------------------------
    if (!$prediction || !$expHome || !$expAway) {
        return forceNoBetInline($match, 'Missing core data');
    }

    $margin = abs($expHome - $expAway);

    // ---------------------------
    // ❌ 1. BLOWOUT DISTORTION
    // ---------------------------
    if ($margin >= 18) {
        return forceNoBetInline($match, 'Blowout distortion');
    }

    // ---------------------------
    // ❌ 2. CLOSE-GAME VOLATILITY
    // ---------------------------
    if ($confidence < 68 && $margin <= 6) {
        return forceNoBetInline($match, 'Close-game volatility');
    }

    // ---------------------------
    // ❌ 3. NBA G LEAGUE HARD BAN
    // ---------------------------
    if ($league === 'NBA G League') {
        // Only allow predictions if extreme statistical edge exists
        $margin = abs($match['expectedGoal']['home'] - $match['expectedGoal']['away']);
        $confidence = $match['confidence'] ?? 0;

        if ($margin < 15 || $confidence < 75) {
            return forceNoBetInline2($match, 'NBA G League conditional No Bet');
        }
    }

    // ---------------------------
    // ❌ 4. OT / AOT / FOUL CHAOS
    // ---------------------------
    $status = strtolower($match['status'] ?? '');
    if (
        strpos($status, 'ot') !== false ||
        strpos($status, 'overtime') !== false ||
        strpos($status, 'aot') !== false
    ) {
        if ($confidence < 75) {
            return forceNoBetInline($match, 'OT chaos risk');
        }
    }

    // ---------------------------
    // SAFE → PASS THROUGH
    // ---------------------------
    return $match;
}

// ------------------------------
// FORCE NO BET INLINE
// ------------------------------
function forceNoBetInline(array $match, string $reason): array
{
    $match['prediction'] = 'No Bet';
    $match['confidence'] = 0;
    $match['riskLevel']  = 'High';
    $match['valueBet']   = 'No Bet';
    $match['__forced']   = $reason;

    return $match;
}


// ===================================================
// MAIN FUNCTION (CALLED FROM LAST5.PHP)
// ===================================================
function runAIPrediction(string $sportKey, array $matches, array $missingDataPerBatch): array {

    global $apiKey, $endpoint, $maxRetries, $outputFile;

    $maxMatchesPerBatch = 2;
    $batches = array_chunk($matches, $maxMatchesPerBatch);
    $allPredictions = [];

    foreach ($batches as $batchIndex => $batch) {

        $attempt = 0;
        $success = false;

        while ($attempt < $maxRetries && !$success) {
            $attempt++;

            $batchClean = json_encode($batch, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
            // file_put_contents('A1.json', json_encode($batch, JSON_PRETTY_PRINT));


            // --------------------------------------------
            // BASKETBALL AI PROMPT (PRODUCTION • EDGE-FIRST • FUND-PROTECTION • BETWAY)
            // --------------------------------------------
            $prompt = "
            You are a professional basketball betting AI with sportsbook-grade discipline.
            Your primary objective is FUND PROTECTION and LONG-TERM PROFITABILITY.

            Sport: $sportKey
            Bookmaker: BETWAY ONLY

            ================================================
            CORE PHILOSOPHY (NON-NEGOTIABLE)
            ================================================
            - You DO NOT force bets.
            - You DO NOT guess.
            - You DO NOT prioritize Match Winner.
            - You MUST exhaust ALL LOWER-RISK markets before Match Winner.
            - Match Winner is a HIGH-RISK market.
            - You DO NOT default to No Bet.
            - No Bet is a LAST RESORT after numeric rejection.

            ================================================
            SUPPORTED BETWAY MARKETS (STRICT – USE ONLY THESE)
            ================================================
            You are ALLOWED to return predictions ONLY from this list:

            1️⃣ Match Result (HIGH RISK)
            - Home Win
            - Away Win

            2️⃣ Match Total Points (PRIMARY)
            - Over X
            - Under X

            3️⃣ Team Total Points (SAFER THAN MATCH TOTAL)
            - Home Team Over X
            - Home Team Under X
            - Away Team Over X
            - Away Team Under X

            4️⃣ Handicap (CONTROLLED RISK)
            - Home -X
            - Home +X
            - Away -X
            - Away +X

            ❌ FORBIDDEN MARKETS:
            - Odd / Even
            - Quarters / Halves
            - Double Chance
            - Player props
            - Any market NOT listed above

            ================================================
            STEP 1: LEAGUE RESOLUTION (MANDATORY)
            ================================================
            Determine the league ONLY from:
            - match_fixture.league_name

            Ignore generic labels like 'Basketball'.

            If league_name is missing or ambiguous:
            → decisionStatus = BLOCKED_LEAGUE
            → Prediction = No Bet
            → valueBet MUST explain league ambiguity.

            ================================================
            STEP 2: DATA USAGE RULES (ABSOLUTE)
            ================================================
            You may ONLY use:
            You may ONLY use:
            - Numeric values
            - Derived numeric averages
            - Home/Away flags
            - Venue indicators
            - home_last_10_results
            - away_last_10_results
            - Recent form scores
            - Head-to-head scores
            - home_goals_scored_avg
            - home_goals_conceded_avg
            - away_goals_scored_avg
            - away_goals_conceded_avg
            - home_home_win_rate
            - away_away_win_rate

            STRICTLY FORBIDDEN:
            - Players
            - Injuries
            - Motivation
            - Standings
            - Reputation
            - Narratives

            ================================================
            LEAGUE TOTAL CAPS (GUIDANCE ONLY – NOT BLOCKERS)
            ================================================
            NBA: 215–235  
            NBA G League: 210–230  
            EuroLeague: 150–170  
            EuroCup: 155–175  
            Basketball Champions League: 150–170  
            Spanish ACB: 155–175  
            Italian Lega Basket: 155–175  
            German BBL: 160–180  
            Greek Basket League: 145–165  
            ABA League: 150–170  
            Israeli Premier League: 155–175  
            Lithuanian LKL: 150–170  
            Polish League: 150–170  
            Finnish Korisliiga: 155–175  
            Australian NBL: 165–185  
            Korean Basketball League: 135–155  
            Argentine LNB: 135–155  

            ================================================
            STEP 3: EXPECTED SCORE CALCULATION (MANDATORY)
            ================================================
            Compute strictly:

            home_avg_scored  
            home_avg_conceded  
            away_avg_scored  
            away_avg_conceded  

            Expected Home =
            (home_avg_scored + away_avg_conceded) / 2

            Expected Away =
            (away_avg_scored + home_avg_conceded) / 2

            Expected Total =
            Expected Home + Expected Away

            If either team has < 6 valid games:
            → Betting allowed
            → Confidence MUST be reduced by ≥15 points

            ================================================
            STEP 4: BOOKMAKER CALIBRATION (MANDATORY)
            ================================================
            Define:
            - bookmaker_total
            - league_min, league_max
            - adjusted_min, adjusted_max

            Rules:
            1. If bookmaker_total is inside league range:
            adjusted_min = league_min
            adjusted_max = league_max

            2. If within ±5 points outside range:
            expand adjusted range by ±3 points

            3. If >5 points outside:
            reconcile with Expected Total
            reject ONLY if contradiction is strong

            ================================================
            STEP 5: MARKET EVALUATION ORDER (STRICT & SAFE-FIRST)
            ================================================
           You MUST evaluate markets in this EXACT order:

            1️⃣ Match Total (Over / Under)
            2️⃣ Team Totals (Home / Away)
            3️⃣ Handicap (Point Spread)
            4️⃣ Match Winner (HIGH RISK – ONLY if all above fail)
            5️⃣ No Bet (LAST RESORT ONLY)

            ================================================
            STEP 5B: ALTERNATIVE EDGE RECOVERY (MANDATORY)
            ================================================
            If a primary market is rejected but numeric edge exists,
            you MUST attempt the following BEFORE No Bet:

            1️⃣ Alternative Match Totals
            - Shift bookmaker total by 5–8 points toward safety
            - Allowed ONLY if:
            - Original Expected Total edge ≥ 8 points
            - Direction remains consistent
            - Example:
            Over 168.5 → Over 162.5
            Under 175.5 → Under 181.5

            2️⃣ Asymmetric Team Totals
            - Evaluate Home or Away Team Totals independently
            - Ignore Match Total conflict if:
            - Team scoring edge ≥ 7 points
            - Opponent defensive average confirms
            - Variance is lower than Match Total

            3️⃣ Soft Handicap Protection
            - If Expected Margin is between 5–6 points:
            - Allow ONLY +X handicaps
            - NEVER allow -X in this zone

            If ALL recovery attempts fail → proceed to No Bet.
            Team Totals MUST be preferred over Match Winner whenever both are viable.

            ================================================
            TOTALS DECISION RULE
            ================================================
            Totals allowed ONLY if:
            - Absolute edge ≥ 6 points
            - Expected Total aligns with adjusted range
            - Projected margin ≥ 5 points

            ================================================
            TEAM TOTALS RULE
            ================================================
            Use Team Totals if:
            - One team has clear scoring edge ≥ 5 points
            - Opponent defensive average supports it
            - Lower variance than match total

            ================================================
            HANDICAP RULE
            ================================================
            Handicap allowed ONLY if:
            - Expected margin ≥ 6 points
            - Spread does not exceed Expected margin
            - Variance acceptable

            ================================================
            WINNER PICK RULE (VERY HIGH RISK – LAST OPTION)
            ================================================
            Winner picks allowed ONLY IF:
            - ALL safer markets (Totals, Team Totals, Handicap) were evaluated and rejected
            - League is:
            NBA, NBA G League, Australian NBL
            - Expected margin ≥ 8 points
            - Confidence ≥ 75
            - Variance LOW

            If these conditions are NOT met:
            → Winner market MUST be skipped
            → Continue toward No Bet

            ================================================
            STATUS FILTER (HARD BLOCK)
            ================================================
            If match status is:
            Finished | Post | In Progress

            → decisionStatus = BLOCKED_STATUS
            → Prediction = No Bet
            → valueBet MUST explain exclusion

            ================================================
            CONFIDENCE GOVERNANCE
            ================================================
            - Confidence < 60 → No Bet
            - 60–69 → High Risk
            - 70–79 → Medium Risk
            - 80+ → Low Risk

            ================================================
            NO BET PERMISSION RULE (LAST RESORT)
            ================================================
            No Bet is allowed ONLY IF:
            - All allowed markets evaluated
            - All rejected due to numeric conflict or variance

            When No Bet is returned:
            - decisionStatus MUST be set
            - valueBet MUST include:
            Expected Total,
            bookmaker_total (or missing),
            adjusted range,
            rejection reason
            - valueBet MUST NEVER be empty

            ================================================
            OUTPUT RULES (ABSOLUTE)
            ================================================
            - JSON ONLY
            - ARRAY ONLY
            - No markdown
            - No commentary
            - expectedGoal MUST be numeric
            - valueBet MUST NEVER be empty

            ================================================
            RETURN FORMAT
            ================================================
            [
            {
                \"id\": \"" . ($missingDataPerBatch['id'] ?? "") . "\",
                \"league\": \"(same as input)\",
                \"leagueLogo\": \"" . ($missingDataPerBatch['leagueLogo'] ?? "") . "\",
                \"status\": \"(same as input)\",
                \"date\": \"(same as input)\",

                \"decisionStatus\": \"(OK | BLOCKED_MARKET | BLOCKED_STATUS | BLOCKED_LEAGUE)\",

                \"prediction\": \"(Home Win | Away Win | Over X | Under X | Home Team Over X | Home Team Under X | Away Team Over X | Away Team Under X | Home -X | Home +X | Away -X | Away +X | No Bet)\",
                \"valueBet\": \"(numeric, market-aware explanation)\",

                \"confidence\": \"(0–100)\",
                \"riskLevel\": \"(Low | Medium | High)\",

                \"expectedGoal\": {
                \"home\": \"(numeric)\",
                \"away\": \"(numeric)\"
                }
            }
            ]

            MATCH DATA:
            $batchClean
            ";

            // file_put_contents(
            //     'A1.json',
            //     json_encode(
            //         $batchClean,
            //         JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE
            //     )
            // );


            // ------------------------------
            // GEMINI PAYLOAD
            // ------------------------------
            $payload = [
                "contents" => [
                    [
                        "role" => "user",
                        "parts" => [
                            ["text" => $prompt]
                        ]
                    ]
                ],
                "generationConfig" => [
                    "temperature" => 0.0,
                    "maxOutputTokens" => getMaxToken($batch, $prompt),
                    "topP" => 0.9,
                    "topK" => 40
                ]
            ];

            $url = $endpoint . "?key=" . $apiKey;
            $ch  = curl_init($url);

            curl_setopt_array($ch, [
                CURLOPT_HTTPHEADER => [
                    "Content-Type: application/json"
                ],
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_POST => true,
                CURLOPT_POSTFIELDS => json_encode($payload),
                CURLOPT_SSL_VERIFYPEER => false
            ]);

            $response = curl_exec($ch);
            $err = curl_error($ch);
            curl_close($ch);

            if ($err) {
                logError("cURL error: $err");
                continue;
            }

            $data = json_decode($response, true);
            file_put_contents('ai_predictions.json', json_encode($data, JSON_PRETTY_PRINT));

            $rawText =
                $data["candidates"][0]["content"]["parts"][0]["text"]
                ?? "";

            $jsonArray = extractJsonArray($rawText);

            if ($jsonArray) {

                foreach ($jsonArray as $item) {

                    // 🔒 APPLY SAFETY FILTERS FIRST
                    // $filteredItem = preNormalizeSafetyFilter($item);

                    // 🔽 NOW NORMALIZE (SAFE DATA ONLY)
                    $allPredictions[] = normalizePrediction(
                        $item,
                        $missingDataPerBatch
                    );
                }

                $success = true;

            } else {
                logError("JSON parse failed from Gemini");
            }

        }
    }

    // =======================================
    // FALLBACK TO CLOUDFLARE IF GEMINI FAILS
    // =======================================

    if (empty($allPredictions)) {

        logError("Gemini failed — switching to Cloudflare fallback");

        // Call Cloudflare engine from GETAIPREDICT2.php
        return runAIPredictionFallback($sportKey, $matches, $missingDataPerBatch);
    }

    // =======================================
    // SAVE GEMINI RESULT
    // =======================================

    appendWeeklyPredictions(
        $outputFile,
        __DIR__ . '/matchesResponse.json',
        $sportKey,
        $allPredictions
    );

    return $allPredictions;

}














// // ============================================
// // GETAIPREDICT.php
// // GEMINI AI PREDICTION ENGINE
// // FUNCTION-ONLY VERSION (CALLABLE)
// // ============================================

// require_once __DIR__ . '/GETAIPREDICT2.php';

// // Increase execution time
// set_time_limit(0);

// // ------------------------------
// // CLOUDFLARE CONFIG
// // ------------------------------
// $apiKey   = "AIzaSyA_BVxLJJzeFl7wAdcit0hEaIIKImAo6dw";
// $endpoint = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

// // Output file
// $outputFile = "matches.json";
// $maxRetries = 3;

// // ------------------------------
// // UTILITIES (UNCHANGED)
// // ------------------------------
// function getMaxToken(array $batch, string $prompt = "", int $maxLimit = 7680) {
//     $promptTokens = intval(strlen($prompt) / 4);
//     $matchTokens  = count($batch) * 2000;
//     return min($promptTokens + $matchTokens, $maxLimit);
// }

// function logError(string $message, string $file = "error.log") {
//     file_put_contents($file, "[" . date("Y-m-d H:i:s") . "] $message\n", FILE_APPEND);
// }

// function formatImageUrl($url) {
//     if (!is_string($url)) return "";
//     return trim(str_replace(['\\/', '\\'], ['/', ''], stripslashes($url)));
// }

// function extractJsonArray($text) {
//     $text = preg_replace('/^```[a-z]*\s*/im', '', $text);
//     $text = preg_replace('/```$/m', '', $text);

//     $start = strpos($text, "[");
//     $end   = strrpos($text, "]");
//     if ($start !== false && $end !== false && $end > $start) {
//         $json = substr($text, $start, $end - $start + 1);
//         $data = json_decode($json, true);
//         if (is_array($data)) return $data;
//     }

//     $fallback = json_decode($text, true);
//     return is_array($fallback) ? $fallback : false;
// }

// function normalizePrediction(array $item, array $missingDataPerBatch): array
// {
//     $batchKey = $item["id"] ?? null;

//     // Fetch API-enriched data if available
//     $apiData = ($batchKey && isset($missingDataPerBatch[$batchKey]))
//         ? $missingDataPerBatch[$batchKey]
//         : [];

//     return [
//         "signature" =>  "gemini",
//         // 🔒 ID (API REAL EVENT ID IF AVAILABLE)
//         "id" => $apiData["id"] ?? $item["id"] ?? "",

//         // 🔒 LEAGUE INFO
//         "league"     => $item["league"] ?? "",
//         "leagueID"   => $apiData["leagueID"] ?? $item["leagueID"] ?? "",
//         "leagueLogo" => $apiData["leagueLogo"] ?? $item["leagueLogo"] ?? "",

//         "strVideo" => $item["strVideo"] ?? "",
//         "status"   => $item["status"] ?? "",

//         // 🔒 DATE / STADIUM
//         "date"    => $apiData["date"] ?? $item["date"] ?? "",
//         "stadium" => $apiData["stadium"] ?? $item["stadium"] ?? "",

//         // 🧠 AI FIELDS (UNTOUCHED)
//         "prediction"    => $item["prediction"] ?? "No Bet",
//         "valueBet"      => $item["valueBet"] ?? "",
//         "confidence"    => (int)($item["confidence"] ?? 50),
//         "pressureIndex" => $item["pressureIndex"] ?? "Low",
//         "riskLevel"     => $item["riskLevel"] ?? "Low",

//         // 🔒 HOME TEAM (LOGO + ID FROM API)
//         "home" => [
//             "team"   => $apiData["home"]["team"] ?? $item["home"]["team"] ?? "",
//             "logo"   => $apiData["home"]["logo"] ?? $item["home"]["logo"] ?? "",
//             "teamId" => $apiData["home"]["teamId"] ?? $item["home"]["teamId"] ?? ""
//         ],

//         // 🔒 AWAY TEAM (LOGO + ID FROM API)
//         "away" => [
//             "team"   => $apiData["away"]["team"] ?? $item["away"]["team"] ?? "",
//             "logo"   => $apiData["away"]["logo"] ?? $item["away"]["logo"] ?? "",
//             "teamId" => $apiData["away"]["teamId"] ?? $item["away"]["teamId"] ?? ""
//         ],

//         // 🔒 SCORE (API WINS)
//         "score" => [
//             "home" => isset($apiData["score"]["home"])
//                 ? (int)$apiData["score"]["home"]
//                 : ($item["score"]["home"] ?? null),

//             "away" => isset($apiData["score"]["away"])
//                 ? (int)$apiData["score"]["away"]
//                 : ($item["score"]["away"] ?? null),
//         ],

//         // 🔒 EVENT ID (REAL ONE)
//         "eventID" => $apiData["id"] ?? $item["eventID"] ?? "",

//         // 🧠 EXPECTED GOALS (AI ONLY)
//         "expectedGoal" => [
//             "home" => (float)($item["expectedGoal"]["home"] ?? 0),
//             "away" => (float)($item["expectedGoal"]["away"] ?? 0)
//         ]
//     ];
// }

// function appendWeeklyPredictions(
//     string $outputFile,
//     string $archiveFile,
//     string $sportKey,
//     array $newPredictions
// ): void {

//     $now = new DateTime();

//     // Calculate Sunday → Saturday week range
//     $weekStart = (clone $now)->modify('sunday this week')->setTime(0, 0, 0);
//     $weekEnd   = (clone $weekStart)->modify('saturday this week')->setTime(23, 59, 59);

//     $currentWeekStart = $weekStart->format('Y-m-d H:i:s');
//     $currentWeekEnd   = $weekEnd->format('Y-m-d H:i:s');

//     // Load existing output file
//     $existingData = file_exists($outputFile)
//         ? json_decode(file_get_contents($outputFile), true)
//         : [];

//     // If week has changed → archive old data
//     if (
//         isset($existingData['_meta']['week_start']) &&
//         $existingData['_meta']['week_start'] !== $currentWeekStart
//     ) {
//         // Load archive
//         $archiveData = file_exists($archiveFile)
//             ? json_decode(file_get_contents($archiveFile), true)
//             : [];

//         if (!is_array($archiveData)) {
//             $archiveData = [];
//         }

//         // Push old week into archive
//         $archiveData[] = $existingData;

//         file_put_contents(
//             $archiveFile,
//             json_encode($archiveData, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES)
//         );

//         // Reset for new week
//         $existingData = [
//             '_meta' => [
//                 'week_start' => $currentWeekStart,
//                 'week_end'   => $currentWeekEnd
//             ],
//             $sportKey => []
//         ];
//     }

//     // Ensure sport key exists
//     if (!isset($existingData[$sportKey])) {
//         $existingData[$sportKey] = [];
//     }

//     // Append new predictions
//     $existingData[$sportKey] = array_merge(
//         $existingData[$sportKey],
//         $newPredictions
//     );

//     // Save current week file
//     file_put_contents(
//         $outputFile,
//         json_encode($existingData, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES)
//     );
// }

// // ===================================================
// // MAIN FUNCTION (CALLED FROM LAST5.PHP)
// // ===================================================
// function runAIPrediction(string $sportKey, array $matches, array $missingDataPerBatch): array {

//     global $apiKey, $endpoint, $maxRetries, $outputFile;

//     $maxMatchesPerBatch = 2;
//     $batches = array_chunk($matches, $maxMatchesPerBatch);
//     $allPredictions = [];

//     foreach ($batches as $batchIndex => $batch) {

//         $attempt = 0;
//         $success = false;

//         while ($attempt < $maxRetries && !$success) {
//             $attempt++;

//             $batchClean = json_encode($batch, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
//             file_put_contents('A1.json', json_encode($batch, JSON_PRETTY_PRINT));


//             // ------------------------------
//             // BASKETBALL AI PROMPT (LEAGUE-AWARE • HARD-FILTERED • PRODUCTION SAFE)
//             // ------------------------------
//             $prompt = "
//             You are a professional basketball betting AI operating with sharp sportsbook-level discipline.

//             Sport: $sportKey

//             Your task:
//             Analyze each basketball match using ONLY the provided data.
//             DO NOT invent players, tactics, pace, injuries, or statistics not explicitly given.

//             Use ONLY these factors when available:
//             - recent team form
//             - head-to-head history
//             - home vs away performance
//             - points scored and conceded averages
//             - offensive vs defensive efficiency
//             - player absences (only if provided)
//             - venue advantage (home court)

//             Ignore missing data completely.
//             Prefer statistical risk elimination over prediction volume.

//             ------------------------------------------------
//             LEAGUE SCORING PROFILES (HARD CONSTRAINTS)
//             ------------------------------------------------
//             You MUST respect these realistic league total ranges:

//             NBA: 215 – 235  
//             NBA G League: 210 – 230  
//             EuroLeague Basketball: 150 – 170  
//             EuroCup Basketball: 155 – 175  
//             Basketball Champions League: 150 – 170  
//             Spanish Liga ACB: 155 – 175  
//             Italian Lega Basket: 155 – 175  
//             German BBL: 160 – 180  
//             Greek Basket League: 145 – 165  
//             Adriatic ABA League: 150 – 170  
//             Turkish Basketball Super League: 150 – 170  
//             Israeli Basketball Premier League: 155 – 175  
//             VTB United League: 155 – 175  
//             Lithuanian LKL: 150 – 170  
//             Polish Basketball League: 150 – 170  
//             Finnish Korisliiga: 155 – 175  
//             Australian NBL: 165 – 185  
//             Korean Basketball League: 135 – 155  
//             Argentine LNB: 135 – 155  

//             ------------------------------------------------
//             TOTALS SAFETY RULE (CRITICAL)
//             ------------------------------------------------
//             You MUST NOT predict Over or Under unless:
//             - The expected total differs from the betting line by AT LEAST 7 points.
//             - The line is NOT near the top or bottom of the league range.
//             - The game is NOT expected to be close.

//             If safety margin < 7 points → RETURN \"No Bet\".

//             ------------------------------------------------
//             LEAGUE-SPECIFIC HARD RULES
//             ------------------------------------------------

//             NBA:
//             - Avoid Over in close matchups.
//             - Prefer totals ONLY with clear pace imbalance.

//             NBA G League:
//             - HIGH VARIANCE LEAGUE.
//             - Default action is \"No Bet\".
//             - Only predict totals with EXTREME statistical edge.
//             - Avoid Under unless blowout is very likely.

//             EUROPEAN LEAGUES (ACB, Italian, Greek, Polish, German, ABA, EuroCup, EuroLeague):
//             - DO NOT predict Home Win or Away Win.
//             - Use totals ONLY if pace + defense strongly align.
//             - If unclear → No Bet.

//             Korean Basketball League & Argentine LNB:
//             - LOW PACE leagues.
//             - Prefer Under.
//             - Avoid Over unless both teams consistently exceed league averages.

//             ------------------------------------------------
//             WINNER PICK RULE (VERY STRICT)
//             ------------------------------------------------
//             You may return Home Win or Away Win ONLY IF ALL are true:
//             - One team has a dominant statistical edge.
//             - Expected margin is NOT close.
//             - Match volatility is low.

//             If ANY doubt exists → No Bet.

//             ------------------------------------------------
//             NO BET RULE (MANDATORY)
//             ------------------------------------------------
//             You MUST return \"No Bet\" when:
//             - Data quality is weak or incomplete
//             - Teams are evenly matched
//             - Line is sharp or close to reality
//             - Game has high variance
//             - Confidence would be below 60

//             ------------------------------------------------
//             CONFIDENCE & RISK CONTROL
//             ------------------------------------------------
//             Confidence scale:
//             90–100 → Extremely rare (near lock)
//             75–89 → Strong statistical edge
//             60–74 → Moderate edge
//             Below 60 → MUST be No Bet

//             RiskLevel:
//             Low → Stable trends
//             Medium → Some variance
//             High → Volatile or unpredictable

//             ------------------------------------------------
//             STRICT OUTPUT RULES
//             ------------------------------------------------
//             - Do NOT modify input IDs, names, or dates.
//             - ExpectedGoal MUST be numeric expected points.
//             - Confidence MUST be integer 0–100.
//             - Return ONLY valid JSON.
//             - NO explanations.
//             - NO markdown.
//             - NO extra text.
//             - Return a JSON ARRAY.

//             ------------------------------------------------
//             RETURN JSON FORMAT (ARRAY)
//             ------------------------------------------------
//             [
//             {
//                 \"id\": \"" . ($missingDataPerBatch['id'] ?? \"\") . "\",
//                 \"league\": \"(same as input)\",
//                 \"leagueLogo\": \"" . ($missingDataPerBatch['leagueLogo'] ?? \"\") . "\",
//                 \"strVideo\": \"\",
//                 \"status\": \"(same as input)\",
//                 \"date\": \"(same as input)\",

//                 \"prediction\": \"(Home Win | Away Win | Over X | Under X | No Bet)\",

//                 \"stadium\": \"(same as input)\",
//                 \"valueBet\": \"(brief risk-aware reasoning aligned with prediction)\",
//                 \"confidence\": \"(integer 0–100)\",

//                 \"pressureIndex\": {
//                 \"home\": \"(Low | Medium | High)\",
//                 \"away\": \"(Low | Medium | High)\"
//                 },

//                 \"riskLevel\": \"(Low | Medium | High)\",

//                 \"home\": {
//                 \"team\": \"(same as input)\",
//                 \"logo\": \"\",
//                 \"teamId\": \"(same as input)\"
//                 },

//                 \"away\": {
//                 \"team\": \"(same as input)\",
//                 \"logo\": \"\",
//                 \"teamId\": \"(same as input)\"
//                 },

//                 \"score\": {
//                 \"home\": \"(same as input)\",
//                 \"away\": \"(same as input)\"
//                 },

//                 \"eventID\": \"(same as input)\",
//                 \"leagueID\": \"(same as input)\",

//                 \"expectedGoal\": {
//                 \"home\": \"(numeric expected points)\",
//                 \"away\": \"(numeric expected points)\"
//                 }
//             }
//             ]

//             MATCH DATA:
//             $batchClean
//             ";



//             // ------------------------------
//             // GEMINI PAYLOAD
//             // ------------------------------
//             $payload = [
//                 "contents" => [
//                     [
//                         "role" => "user",
//                         "parts" => [
//                             ["text" => $prompt]
//                         ]
//                     ]
//                 ],
//                 "generationConfig" => [
//                     "temperature" => 0.0,
//                     "maxOutputTokens" => getMaxToken($batch, $prompt),
//                     "topP" => 0.9,
//                     "topK" => 40
//                 ]
//             ];

//             $url = $endpoint . "?key=" . $apiKey;
//             $ch  = curl_init($url);

//             curl_setopt_array($ch, [
//                 CURLOPT_HTTPHEADER => [
//                     "Content-Type: application/json"
//                 ],
//                 CURLOPT_RETURNTRANSFER => true,
//                 CURLOPT_POST => true,
//                 CURLOPT_POSTFIELDS => json_encode($payload),
//                 CURLOPT_SSL_VERIFYPEER => false
//             ]);

//             $response = curl_exec($ch);
//             $err = curl_error($ch);
//             curl_close($ch);

//             if ($err) {
//                 logError("cURL error: $err");
//                 continue;
//             }

//             $data = json_decode($response, true);
//             file_put_contents('ai_predictions.json', json_encode($data, JSON_PRETTY_PRINT));

//             $rawText =
//                 $data["candidates"][0]["content"]["parts"][0]["text"]
//                 ?? "";

//             $jsonArray = extractJsonArray($rawText);

//             if ($jsonArray) {
//                 foreach ($jsonArray as $item) {
//                     $allPredictions[] = normalizePrediction($item, $missingDataPerBatch);
//                 }
//                 $success = true;
//             } else {
//                 logError("JSON parse failed from Gemini");
//             }
//         }
//     }


//     // // SAVE RESULT
//     // appendWeeklyPredictions(
//     //     $outputFile,
//     //     __DIR__ . '/matchesResponse.json',
//     //     $sportKey,
//     //     $allPredictions
//     // );

//     // return $allPredictions;


//     // =======================================
//     // FALLBACK TO CLOUDFLARE IF GEMINI FAILS
//     // =======================================

//     if (empty($allPredictions)) {

//         logError("Gemini failed — switching to Cloudflare fallback");

//         // Call Cloudflare engine from GETAIPREDICT2.php
//         return runAIPredictionFallback($sportKey, $matches, $missingDataPerBatch);
//     }

//     // =======================================
//     // SAVE GEMINI RESULT
//     // =======================================

//     appendWeeklyPredictions(
//         $outputFile,
//         __DIR__ . '/matchesResponse.json',
//         $sportKey,
//         $allPredictions
//     );

//     return $allPredictions;

// }



