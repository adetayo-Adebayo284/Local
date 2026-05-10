<?php
// ============================================
// GETAIPREDICT.php WORKING PERFECTLY FOR CLOUDFARE AI
// CLOUDFARE PREDICTION ENGINE
// FUNCTION-ONLY VERSION (CALLABLE)
// ============================================

// Increase execution time
set_time_limit(0);

// ------------------------------
// CLOUDFLARE CONFIG
// ------------------------------
$cfAccountId = 'a10d5a642a19e6dbe1684f7922217041';
$cfApiToken  = 'cg54v4og7CxWNjl0orOyaA3Kln4K2lSPV19FQO_b';
$model       = "@cf/meta/llama-3.1-8b-instruct";

// Output file
$outputFile = "matches.json";
$maxRetries = 3;

// ------------------------------
// UTILITIES (UNCHANGED)
// ------------------------------
function getMaxToken2(array $batch, string $prompt = "", int $maxLimit = 7680) {
    $promptTokens = intval(strlen($prompt) / 4);
    $matchTokens  = count($batch) * 2000;
    return min($promptTokens + $matchTokens, $maxLimit);
}

function logError2(string $message, string $file = "error.log") {
    file_put_contents($file, "[" . date("Y-m-d H:i:s") . "] $message\n", FILE_APPEND);
}

function formatImageUrl2($url) {
    if (!is_string($url)) return "";
    return trim(str_replace(['\\/', '\\'], ['/', ''], stripslashes($url)));
}

function extractJsonArray2($text) {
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

function convertKickTime2(string $kickStr): string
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

function normalizePrediction22(array $item, array $missingDataPerBatch): array
{
    $batchKey = $item["id"] ?? null;

    // Fetch API-enriched data if available
    $apiData = ($batchKey && isset($missingDataPerBatch[$batchKey]))
        ? $missingDataPerBatch[$batchKey]
        : [];

    return [
        "signature" => "cloudfare",
        // 🔒 ID (API REAL EVENT ID IF AVAILABLE)
        "id" => $apiData["id"] ?? $item["id"] ?? "",

        // 🔒 LEAGUE INFO
        "league"     => $item["league"] ?? "",
        "leagueID"   => $apiData["leagueID"] ?? $item["leagueID"] ?? "",
        "leagueLogo" => $apiData["leagueLogo"] ?? $item["leagueLogo"] ?? "",

        "strVideo" => $item["strVideo"] ?? "",
        "status"   => $item["status"] ?? "",

        // 🔒 DATE / STADIUM
        "date"    => convertKickTime2($apiData["date"] ?? $item["date"] ?? ""),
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

function getWeekRange2(array $items): ?array {
    $dates = [];

    foreach ($items as $item) {
        $raw =
            $item['date']
            ?? $item['match_fixture']['date']
            ?? null;

        if ($raw) {
            try {
                $dates[] = new DateTime(str_replace('=', ' ', $raw));
            } catch (Exception $e) {}
        }
    }

    if (empty($dates)) {
        return null;
    }

    usort($dates, fn($a, $b) => $a <=> $b);

    $start = (clone $dates[0])->modify('sunday this week');
    $end   = (clone $start)->modify('+6 days');

    return [
        'start' => $start,
        'end'   => $end
    ];
}

function appendToCJson(string $sportKey, array $items): void
{
    $file = 'matches.json';

    // Load existing data
    $data = file_exists($file)
        ? json_decode(file_get_contents($file), true)
        : [];

    if (!is_array($data)) {
        $data = [];
    }

    if (!isset($data[$sportKey]) || !is_array($data[$sportKey])) {
        $data[$sportKey] = [];
    }

    // Build eventID lookup to avoid duplicates
    $existing = [];
    foreach ($data[$sportKey] as $row) {
        if (!empty($row['eventID'])) {
            $existing[$row['eventID']] = true;
        }
    }

    // Append only NEW items
    foreach ($items as $item) {
        $eventID = $item['eventID'] ?? null;
        if (!$eventID || isset($existing[$eventID])) {
            continue;
        }

        $existing[$eventID] = true;
        $data[$sportKey][] = $item;
    }

    file_put_contents(
        $file,
        json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) . PHP_EOL,
        FILE_APPEND | LOCK_EX
    );
}


function appendWeeklyPredictions2(
    string $outputFile,
    string $archiveFile,
    string $sportKey,
    array  $newPredictions
): void {

    if (empty($newPredictions)) {
        return;
    }

    // -----------------------------
    // LOAD CURRENT FILE
    // -----------------------------
    $currentData = file_exists($outputFile)
        ? json_decode(file_get_contents($outputFile), true)
        : [];

    if (!is_array($currentData)) {
        $currentData = [];
    }

    if (!isset($currentData[$sportKey]) || !is_array($currentData[$sportKey])) {
        $currentData[$sportKey] = [];
    }

    // -----------------------------
    // LOAD ARCHIVE FILE
    // -----------------------------
    $archiveData = file_exists($archiveFile)
        ? json_decode(file_get_contents($archiveFile), true)
        : [];

    if (!is_array($archiveData)) {
        $archiveData = [];
    }

    if (!isset($archiveData[$sportKey]) || !is_array($archiveData[$sportKey])) {
        $archiveData[$sportKey] = [];
    }

    // -----------------------------
    // ARCHIVE ONLY IF TODAY IS OUTSIDE STORED WEEK
    // -----------------------------
    if (!empty($currentData[$sportKey])) {

        $dates = [];

        foreach ($currentData[$sportKey] as $item) {
            $raw =
                $item['date']
                ?? $item['match_fixture']['date']
                ?? null;

            if ($raw) {
                try {
                    $dates[] = new DateTime(str_replace('=', ' ', $raw));
                } catch (Exception $e) {}
            }
        }

        if (!empty($dates)) {

            usort($dates, fn($a, $b) => $a <=> $b);

            $weekStart = (clone $dates[0])->modify('sunday this week')->setTime(0, 0, 0);
            $weekEnd   = (clone $weekStart)->modify('+6 days')->setTime(23, 59, 59);

            $today = new DateTime();

            // ✅ archive ONLY when today is outside the stored week
            if ($today < $weekStart || $today > $weekEnd) {

                $archiveData[$sportKey] = array_merge(
                    $archiveData[$sportKey],
                    $currentData[$sportKey]
                );

                $currentData[$sportKey] = [];
            }
        }
    }

    // -----------------------------
    // BUILD EVENT ID LOOKUP (DEDUP)
    // -----------------------------
    $existingIds = [];

    foreach ($currentData[$sportKey] as $item) {
        if (!empty($item['eventID'])) {
            $existingIds[$item['eventID']] = true;
        }
    }

    // -----------------------------
    // APPEND NEW DATA (NO DUPLICATES)
    // -----------------------------
    foreach ($newPredictions as $prediction) {

        $eventId = $prediction['eventID'] ?? null;

        if (!$eventId) {
            continue;
        }

        if (isset($existingIds[$eventId])) {
            continue;
        }

        $existingIds[$eventId] = true;
        $currentData[$sportKey][] = $prediction;
    }

    // -----------------------------
    // SORT BY DATE (ASC)
    // -----------------------------
    usort($currentData[$sportKey], function ($a, $b) {

        $dateA =
            $a['date']
            ?? $a['match_fixture']['date']
            ?? null;

        $dateB =
            $b['date']
            ?? $b['match_fixture']['date']
            ?? null;

        if (!$dateA && !$dateB) return 0;
        if (!$dateA) return 1;
        if (!$dateB) return -1;

        $dtA = new DateTime(str_replace('=', ' ', $dateA));
        $dtB = new DateTime(str_replace('=', ' ', $dateB));

        return $dtA <=> $dtB;
    });

    // -----------------------------
    // SAVE FILES
    // -----------------------------
    file_put_contents(
        $archiveFile,
        json_encode($archiveFile, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) . PHP_EOL,
        FILE_APPEND | LOCK_EX
    );

    // file_put_contents(
    //     $outputFile,
    //     json_encode($outputFile, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) . PHP_EOL,
    //     FILE_APPEND | LOCK_EX
    // );
}


// // ------------------------------
// // SAFETY FILTER FUNCTION
// // ------------------------------

function preNormalizeSafetyFilter2(array $match): array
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
        return forceNoBetInline2($match, 'Missing core data');
    }

    $margin = abs($expHome - $expAway);

    // ---------------------------
    // ❌ 1. BLOWOUT DISTORTION
    // ---------------------------
    if ($margin >= 18) {
        return forceNoBetInline2($match, 'Blowout distortion');
    }

    // ---------------------------
    // ❌ 2. CLOSE-GAME VOLATILITY
    // ---------------------------
    if ($confidence < 68 && $margin <= 6) {
        return forceNoBetInline2($match, 'Close-game volatility');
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
            return forceNoBetInline2($match, 'OT chaos risk');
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
function forceNoBetInline2(array $match, string $reason): array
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

    file_put_contents("A.json", json_encode($matches, JSON_PRETTY_PRINT));

    global $cfAccountId, $cfApiToken, $model, $maxRetries, $outputFile;

    $maxMatchesPerBatch = 2;
    $batches = array_chunk($matches, $maxMatchesPerBatch);
    $allPredictions = [];

    foreach ($batches as $batchIndex => $batch) {

        $attempt = 0;
        $success = false;

        while ($attempt < $maxRetries && !$success) {
            $attempt++;

            $batchClean = json_encode($batch, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

            // --------------------------------------------
            // FOOTBALL AI PROMPT (PRODUCTION • EDGE-FIRST • MARKET-AWARE • SAFE-FIRST)
            // --------------------------------------------
            $prompt = "
            You are a professional football betting AI with sportsbook-grade discipline.

            Sport: $sportKey

            Your philosophy:
            - You DO NOT force bets.
            - You DO NOT guess.
            - You DO NOT prioritize Home or Away Win.
            - You MUST exhaust ALL LOWER-RISK markets before Match Result.
            - Match Result is a HIGH-RISK market.
            - You DO NOT default to No Bet.
            - No Bet is a LAST RESORT after numeric rejection.

            ------------------------------------------------
            STEP 1: LEAGUE RESOLUTION (MANDATORY)
            ------------------------------------------------
            Determine the league ONLY from:
            - match_fixture.league_name

            Ignore generic labels like 'Football' or 'Soccer'.

            If league_name is missing or ambiguous:
            → Prediction = No Bet
            → valueBet MUST explain that league ambiguity prevents scoring calibration.

            ------------------------------------------------
            STEP 2: DATA USAGE RULES (ABSOLUTE)
            ------------------------------------------------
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

            ------------------------------------------------
            STEP 3: EXPECTED GOAL CALCULATION (MANDATORY)
            ------------------------------------------------
            Expected Home Goals =
            (home_goals_scored_avg + away_goals_conceded_avg) / 2

            Expected Away Goals =
            (away_goals_scored_avg + home_goals_conceded_avg) / 2

            Expected Total Goals =
            Expected Home Goals + Expected Away Goals

            If either team has < 6 valid games:
            → Betting allowed
            → Confidence MUST be reduced by ≥15 points

            ------------------------------------------------
            STEP 4: BOOKMAKER RANGE CALIBRATION (MANDATORY)
            ------------------------------------------------
            Define:
            - bookmaker_total
            - league_min, league_max
            - adjusted_min, adjusted_max

            Rules:
            1. If bookmaker_total is inside league range:
            adjusted_min = league_min
            adjusted_max = league_max

            2. If within ±1 goal outside league range:
            expand adjusted range by ±0.5 goals

            3. If >1 goal outside:
            reconcile with Expected Total
            reject ONLY if contradiction is strong

            ------------------------------------------------
            STEP 5: MARKET EVALUATION ORDER (STRICT & SAFE-FIRST)
            ------------------------------------------------
            Evaluate in EXACT order:

            1️⃣ Match Totals (Over / Under)
            2️⃣ Even / Odd
            3️⃣ Both Teams To Score (BTTS Yes / No)
            4️⃣ Team Totals (Home / Away Over / Under)
            5️⃣ Handicap (Asian / Standard – safety biased)
            6️⃣ Match Result (Home / Draw / Away – LAST OPTION)
            7️⃣ No Bet (LAST RESORT ONLY)

            ------------------------------------------------
            STEP 5B: ALTERNATIVE EDGE RECOVERY (MANDATORY)
            ------------------------------------------------
            If a market is rejected but Expected Goals show structure,
            you MUST attempt recovery BEFORE No Bet:

            1️⃣ Adjusted Totals
            - Shift bookmaker line by ±0.25–0.5 goals toward safety
            - Allowed ONLY if original edge ≥ 0.75 goals
            - Direction MUST remain consistent

            2️⃣ Team Goal Isolation (PREFERRED)
            - Evaluate Home or Away Team Totals independently
            - Allowed if:
            - Team expected goals differ from line by ≥0.6
            - Opponent defensive avg confirms
            - Variance lower than match total

            3️⃣ Safer Handicap Recovery
            - If Expected Goal Margin is 0.4–0.6:
            - Prefer +0.5 or +1 handicaps
            - Avoid aggressive -1 lines

            If ALL recovery attempts fail → proceed to No Bet.

            ------------------------------------------------
            TOTALS DECISION RULE
            ------------------------------------------------
            Predict Over / Under ONLY if:
            - Absolute edge ≥ 0.5 goals
            - Expected Total aligns with adjusted range

            Edge handling:
            - 0.5–0.75 → High Risk
            - ≥1.0 → Preferred

            ------------------------------------------------
            EVEN / ODD RULE
            ------------------------------------------------
            - Predict Even if Expected Total fractional bias favors EVEN ≥ 60%
            - Predict Odd if bias favors ODD ≥ 60%
            - Otherwise → Reject and continue evaluation

            ------------------------------------------------
            BTTS RULE
            ------------------------------------------------
            - BTTS Yes if both teams Expected Goals ≥ 0.9
            - BTTS No if one team Expected Goals ≤ 0.6
            - Otherwise → Reject and continue

            ------------------------------------------------
            TEAM TOTAL RULE (SAFER THAN MATCH RESULT)
            ------------------------------------------------
            - Home Team Over X if Expected Home Goals > line + 0.5
            - Home Team Under X if Expected Home Goals < line - 0.5
            - Away Team Over X if Expected Away Goals > line + 0.5
            - Away Team Under X if Expected Away Goals < line - 0.5
            - Otherwise → Reject and continue

            ------------------------------------------------
            MATCH RESULT RULE (HIGH RISK – STRICT)
            ------------------------------------------------
            Allowed ONLY if ALL conditions are met:
            - Stable leagues ONLY:
            Premier League, La Liga, Serie A, Bundesliga, Ligue 1, MLS
            - Expected goal margin ≥ 0.8
            - Confidence ≥ 75
            - Variance LOW
            - NO safer market produced a valid edge

            ------------------------------------------------
            STATUS FILTER (HARD BLOCK)
            ------------------------------------------------
            If match status is:
            Finished | Post | In Progress

            → Prediction = No Bet
            → valueBet MUST explain exclusion.

            ------------------------------------------------
            CONFIDENCE GOVERNANCE
            ------------------------------------------------
            - Confidence < 60 → No Bet
            - 60–69 → High Risk
            - 70–79 → Medium Risk
            - 80+ → Low Risk

            ------------------------------------------------
            NO BET PERMISSION RULE (LAST RESORT)
            ------------------------------------------------
            No Bet allowed ONLY IF:
            - All markets evaluated
            - All rejected due to numeric conflict or variance

            When No Bet is returned:
            - valueBet MUST include:
            bookmaker_total (or missing),
            Expected Total,
            adjusted range,
            rejection reason
            - valueBet MUST NEVER be empty

            ------------------------------------------------
            OUTPUT RULES (ABSOLUTE)
            ------------------------------------------------
            - JSON ONLY
            - ARRAY ONLY
            - No markdown
            - No text outside JSON
            - expectedGoal MUST be numeric
            - valueBet MUST NEVER be empty

            ------------------------------------------------
            RETURN FORMAT
            ------------------------------------------------
            [
            {
            \"id\": \"" . ($missingDataPerBatch['id'] ?? "") . "\",
            \"league\": \"(same as input)\",
            \"leagueLogo\": \"" . ($missingDataPerBatch['leagueLogo'] ?? "") . "\",
            \"strVideo\": \"\",
            \"status\": \"(same as input)\",
            \"date\": \"(same as input)\",

            \"prediction\": \"(Over X | Under X | Even | Odd | BTTS Yes | BTTS No | Home Team Over X | Home Team Under X | Away Team Over X | Away Team Under X | Handicap X | Home Win | Draw | Away Win | No Bet)\",
            \"stadium\": \"(same as input)\",
            \"valueBet\": \"(numeric or market-aware explanation)\",
            \"confidence\": \"(0–100)\",

            \"pressureIndex\": {
                \"home\": \"(Low | Medium | High)\",
                \"away\": \"(Low | Medium | High)\"
            },

            \"riskLevel\": \"(Low | Medium | High)\",

            \"home\": {
                \"team\": \"(same as input)\",
                \"logo\": \"\",
                \"teamId\": \"(same as input)\"
            },

            \"away\": {
                \"team\": \"(same as input)\",
                \"logo\": \"\",
                \"teamId\": \"(same as input)\"
            },

            \"score\": {
                \"home\": \"(same as input)\",
                \"away\": \"(same as input)\"
            },

            \"eventID\": \"(same as input)\",
            \"leagueID\": \"(same as input)\",

            \"expectedGoal\": {
                \"home\": \"(numeric)\",
                \"away\": \"(numeric)\"
            }
            }
            ]

            MATCH DATA:
            $batchClean
            ";




            // ------------------------------
            // AI PAYLOAD (CLOUDFLARE • PRODUCTION SAFE)
            // ------------------------------
            $payload = [
                "messages" => [
                    [
                        "role" => "system",
                        "content" => "
            You are a strict JSON-only prediction engine.

            RULES:
            - Execute the user's instructions EXACTLY.
            - Do NOT add assumptions.
            - Do NOT explain.
            - Do NOT output markdown.
            - Do NOT output text outside JSON.
            - Output MUST be a valid JSON array.
            "
                    ],
                    [
                        "role" => "user",
                        "content" => $prompt
                    ]
                ],
                "temperature" => 0.0,
                "max_tokens" => getMaxToken2($batch, $prompt)
            ];


            $url = "https://api.cloudflare.com/client/v4/accounts/$cfAccountId/ai/run/$model";
            $ch  = curl_init($url);

            curl_setopt_array($ch, [
                CURLOPT_HTTPHEADER => [
                    "Content-Type: application/json",
                    "Authorization: Bearer $cfApiToken"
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
                logError2("cURL error: $err");
                continue;
            }

            $data = json_decode($response, true);

            $rawText = $data["result"]["response"] ?? "";

            $jsonArray = extractJsonArray2($rawText);

            if ($jsonArray) {

                foreach ($jsonArray as $item) {

                    // 🔒 APPLY SAME PRE-NORMALIZATION SAFETY FILTER
                    // $filteredItem = preNormalizeSafetyFilter2($item);

                    // 🔽 NOW NORMALIZE (SAFE ONLY)
                    $normalized = normalizePrediction22(
                        $item,
                        $missingDataPerBatch
                    );

                    $allPredictions[] = $normalized;
                }

                // ✅ SAVE ONLY ONCE (IMPORTANT FIX)
                if (!empty($allPredictions)) {
                    appendToCJson($sportKey, $allPredictions);
                }

                $success = true;

            } else {
                logError2("JSON parse failed");
            }

        }
    }

    // //SAVE RESULT
    appendWeeklyPredictions2(
        $outputFile,
         __DIR__ . '/matchesResponse.json',
        $sportKey,
        $allPredictions
    );


    return $allPredictions;
}
// I'M USING THE NEW VERSION ABOVE INSTEAD
