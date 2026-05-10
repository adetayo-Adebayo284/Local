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

        // // Saskatoon, Canada (no DST, always UTC-6)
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

    file_put_contents( $file, json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) . PHP_EOL, FILE_APPEND | LOCK_EX );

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
        json_encode($currentData, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) . PHP_EOL,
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
function runAIPredictionFallback(string $sportKey, array $matches, array $missingDataPerBatch): array {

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
            // file_put_contents('A.json', json_encode($batch, JSON_PRETTY_PRINT));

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
