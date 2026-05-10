<?php

// // --------------------------------------------------
// // GOOGLE DEEPMIND GEMINI – FULL UPDATE + DYNAMIC TOKEN ENGINE
// // --------------------------------------------------

// set_time_limit(300);

// $apiKey     = "AIzaSyA_BVxLJJzeFl7wAdcit0hEaIIKImAo6dw";
// $endpoint   = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

// $inputFile  = "weekmatch.json";
// $outputFile = "matchesResponse.json";
// $tempOutput = "matchesResponse.tmp";
// $errorLog   = "error.log";

// $batchSize  = 5;
// $maxRetries = 3;
// $cooldown   = 2;

// // --------------------------------------------------
// // UTILITIES
// // --------------------------------------------------

// function safeLog($msg, $file="error.log") {
//     file_put_contents($file, "[" . date("Y-m-d H:i:s") . "] $msg\n", FILE_APPEND);
// }

// function formatImageUrl($url) {
//     if (!is_string($url)) return $url;
//     $clean = stripslashes($url);
//     return str_replace(['\\/', '\\'], ['/', ''], trim($clean));
// }

// function mapStatus($status) {
//     $status = strtoupper(trim($status));
//     $map = [
//         "NS"=>"upcoming","1H"=>"live","HT"=>"live","2H"=>"live","ET"=>"live",
//         "BT"=>"live","PEN"=>"live","FT"=>"finished","AET"=>"finished","FT_PEN"=>"finished",
//         "PST"=>"postponed","SUSP"=>"suspended","INT"=>"suspended","ABD"=>"abandoned",
//         "CANC"=>"cancelled","AWD"=>"awarded","WO"=>"walkover"
//     ];
//     return $map[$status] ?? strtolower($status);
// }


// /**
//  * ------------------------------------------------------------------
//  *  DYNAMIC MAX TOKEN CALCULATOR (Gemini 2.5 Flash)
//  *  - Prevents truncation
//  *  - Adjusts based on prompt + batch size
//  *  - Auto-safe for your use-case
//  * ------------------------------------------------------------------
//  */
// function getMaxToken(array $batch, string $prompt = "", $maxLimit = 65000) {
//     // Rough estimate: 1 token ≈ 4 characters
//     $promptLength = strlen($prompt);
//     $promptTokens = intval($promptLength / 4);

//     // Each match approx 250 tokens
//     $matchTokens = count($batch) * 2000;

//     $estimated = $promptTokens + $matchTokens;

//     // Never exceed API limit
//     return min($estimated, $maxLimit);
// }

// /**
//  * Extract JSON
//  */
// function extractJsonArray($text) {
//     if (!is_string($text)) return false;

//     $text = preg_replace('/^```[a-zA-Z0-9]*\s*/m', '', $text);
//     $text = preg_replace('/```$/m', '', $text);
//     $text = trim($text);

//     $start = strpos($text, "[");
//     $end   = strrpos($text, "]");

//     if ($start !== false && $end !== false && $end > $start) {
//         $json = substr($text, $start, $end - $start + 1);
//         $arr = json_decode($json, true);
//         if (json_last_error() === JSON_ERROR_NONE) return $arr;
//     }

//     $arr2 = json_decode($text, true);
//     if (is_array($arr2)) return $arr2;

//     return false;
// }

// function normalizePrediction(array $item) {
//     $fields = [
//         "id","league","leagueLogo","status","date","prediction","stadium","valueBet",
//         "confident","pressureIndex","riskLevel","home","away","score",
//         "videoId","videourl","eventID","leagueID","xG"
//     ];
//     foreach ($fields as $f) $item[$f] = $item[$f] ?? "";

//     $item["leagueLogo"] = formatImageUrl($item["leagueLogo"]);

//     // HOME TEAM
//     $item["home"] = is_array($item["home"]) ? $item["home"] : [];
//     $item["home"]["team"] = $item["home"]["team"] ?? "";
//     $item["home"]["logo"] = formatImageUrl($item["home"]["logo"] ?? "");
//     $item["home"]["teamId"] = $item["home"]["teamId"] ?? "";
//     $item["home"]["player"] = $item["home"]["player"] ?? ["name"=>"", "image"=>""];
//     $item["home"]["player"]["image"] = formatImageUrl($item["home"]["player"]["image"] ?? "");

//     // AWAY TEAM
//     $item["away"] = is_array($item["away"]) ? $item["away"] : [];
//     $item["away"]["team"] = $item["away"]["team"] ?? "";
//     $item["away"]["logo"] = formatImageUrl($item["away"]["logo"] ?? "");
//     $item["away"]["teamId"] = $item["away"]["teamId"] ?? "";
//     $item["away"]["player"] = $item["away"]["player"] ?? ["name"=>"", "image"=>""];
//     $item["away"]["player"]["image"] = formatImageUrl($item["away"]["player"]["image"] ?? "");

//     // SCORE
//     if (!is_array($item["score"])) $item["score"] = [];
//     $item["score"]["home"] = $item["score"]["home"] ?? "";
//     $item["score"]["away"] = $item["score"]["away"] ?? "";

//     return $item;
// }

// function filterThreeDayMatches($matches) {
//     $dates = [
//         date("Y-m-d", strtotime("-3 day")),
//         date("Y-m-d", strtotime("-2 day")),
//         date("Y-m-d", strtotime("-1 day")),
//         date("Y-m-d"),
//         date("Y-m-d", strtotime("+1 day")), 
//         date("Y-m-d", strtotime("+2 day")), 
//         date("Y-m-d", strtotime("+3 day")),
//     ];
//     $filtered = [];
//     foreach ($matches as $m) {
//         $dateOnly = substr($m["date"] ?? "", 0, 10);
//         if (in_array($dateOnly, $dates)) $filtered[] = $m;
//     }
//     return $filtered;
// }

// // --------------------------------------------------
// // LOAD INPUT MATCHES
// // --------------------------------------------------

// if (!file_exists($inputFile)) die("❌ weekmatch.json not found\n");

// $raw = json_decode(file_get_contents($inputFile), true);
// if (!$raw || !isset($raw["Football"]) || !is_array($raw["Football"])) {
//     die("❌ Invalid weekmatch.json format\n");
// }

// $matches = filterThreeDayMatches($raw["Football"]);

// if (count($matches) === 0) die("❌ No matches found\n");

// echo "✅ Loaded " . count($matches) . " matches\n";

// // --------------------------------------------------
// // BATCH PROCESSING
// // --------------------------------------------------

// $batches = array_chunk($matches, $batchSize);
// $allPredictions = [];

// foreach ($batches as $bIndex => $batch) {
//     echo "🔹 Processing batch ".($bIndex+1)." of ".count($batches)."\n";

//     $attempt = 0;
//     $success = false;

//     while ($attempt < $maxRetries && !$success) {
//         $attempt++;

//         // PROMPT
//         $prompt = "You are a world-class football prediction AI. 
// Analyze each match using RECENT FORM, injuries, head-to-head, tactics, odds, expected goals.
// Return ONLY PURE JSON as STRICTLY STRUCTURED (no explanations):

// [
// {
// \"id\": (same as input),
// \"league\": (same as input),
// \"leagueLogo\": (same as input),
// \"status\": (same as input),
// \"date\": (same as input),
// \"prediction\": (Home Win, Away Win, Draw, Over*, Under*, BTTS),
// \"stadium\": (same as input),
// \"valueBet\": (expected value),
// \"confident\": (percentage),
// \"pressureIndex\": (expected),
// \"riskLevel\": (Low, Medium, High),
// \"home\": {\"team\":..., \"logo\":..., \"teamId\":..., \"player\":{\"name\":...,\"image\":...}},
// \"away\": {\"team\":..., \"logo\":..., \"teamId\":..., \"player\":{\"name\":...,\"image\":...}},
// \"score\": {\"home\":...,\"away\":...},
// \"videoId\": \"\",
// \"videourl\": \"\",
// \"eventID\": (same),
// \"leagueID\": (same),
// \"xG\": (expected)
// }
// ]

// Matches:
// " . json_encode($batch, JSON_PRETTY_PRINT);

//         // DYNAMIC OUTPUT MAX TOKENS
//         $maxTokens = getMaxToken($batch, $prompt);


//         // REQUEST PAYLOAD
//         $request = [
//             "contents"=>[
//                 [
//                     "role"=>"user",
//                     "parts"=>[["text"=>$prompt]]
//                 ]
//             ],
//             "generationConfig"=>[
//                 "temperature"=>0.0,
//                 "maxOutputTokens"=>$maxTokens
//             ]
//         ];

//         // CURL
//         $ch = curl_init("$endpoint?key=$apiKey");
//         curl_setopt($ch, CURLOPT_HTTPHEADER, ["Content-Type: application/json"]);
//         curl_setopt($ch, CURLOPT_POST, true);
//         curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($request));
//         curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
//         curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
//         $response = curl_exec($ch);
//         curl_close($ch);

//         // PARSE RESPONSE
//         $data = json_decode($response, true);

//         $rawText = $data["candidates"][0]["content"]["parts"][0]["text"] ?? "";
//         if (!$rawText) {
//             safeLog("INVALID RESPONSE batch #$bIndex attempt #$attempt: ".substr($response,0,300));
//             continue;
//         }

//         $jsonArr = extractJsonArray($rawText);

//         if ($jsonArr && is_array($jsonArr)) {
//             foreach ($jsonArr as $item) {
//                 if (is_array($item)) $allPredictions[] = normalizePrediction($item);
//             }
//             $success = true;
//         } else {
//             safeLog("FAILED JSON PARSE #$bIndex attempt #$attempt RAW: ".substr($rawText,0,300));
//         }

//         sleep($cooldown);
//     }

//     // FALLBACK
//     if (!$success) {
//         foreach ($batch as $m) {
//             $fallback = [
//                 "id"=>$m["id"]??"",
//                 "league"=>$m["league"]??"",
//                 "leagueLogo"=>formatImageUrl($m["leagueLogo"]??""),
//                 "status"=>"failed",
//                 "date"=>$m["date"]??"",
//                 "prediction"=>"",
//                 "stadium"=>$m["stadium"]??"",
//                 "valueBet"=>"",
//                 "confident"=>"",
//                 "pressureIndex"=>"",
//                 "riskLevel"=>"",
//                 "home"=>[
//                     "team"=>$m["home"]["team"]??"",
//                     "logo"=>formatImageUrl($m["home"]["logo"]??""),
//                     "teamId"=>$m["home"]["teamId"]??"",
//                     "player"=>[
//                         "name"=>$m["home"]["player"]["name"]??"",
//                         "image"=>formatImageUrl($m["home"]["player"]["image"]??"")
//                     ]
//                 ],
//                 "away"=>[
//                     "team"=>$m["away"]["team"]??"",
//                     "logo"=>formatImageUrl($m["away"]["logo"]??""),
//                     "teamId"=>$m["away"]["teamId"]??"",
//                     "player"=>[
//                         "name"=>$m["away"]["player"]["name"]??"",
//                         "image"=>formatImageUrl($m["away"]["player"]["image"]??"")
//                     ]
//                 ],
//                 "score"=>["home"=>"","away"=>""],
//                 "videoId"=>"",
//                 "videourl"=>"",
//                 "eventID"=>$m["eventID"]??$m["id"]??"",
//                 "leagueID"=>$m["leagueID"]??"",
//                 "xG"=>""
//             ];
//             $allPredictions[] = $fallback;
//         }
//     }
// }

// // --------------------------------------------------
// // SAVE OUTPUT
// // --------------------------------------------------

// file_put_contents($tempOutput, json_encode(["Football"=>$allPredictions], JSON_PRETTY_PRINT));
// rename($tempOutput, $outputFile);

// echo "🎉 DONE! Saved → $outputFile\n";





// // ALL MATCHES EXPORTER
// // --------------------------------------------------
// // GOOGLE DEEPMIND GEMINI – FULL UPDATE + DYNAMIC TOKEN ENGINE
// // --------------------------------------------------

// set_time_limit(300);

// $apiKey     = "AIzaSyA_BVxLJJzeFl7wAdcit0hEaIIKImAo6dw";
// $endpoint   = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

// $inputFile  = "weekmatch.json";
// $outputFile = "matchesResponse.json";
// $tempOutput = "matchesResponse.tmp";
// $errorLog   = "error.log";

// $batchSize  = 5;
// $maxRetries = 3;
// $cooldown   = 2;

// // --------------------------------------------------
// // UTILITIES
// // --------------------------------------------------

// function safeLog($msg, $file="error.log") {
//     file_put_contents($file, "[" . date("Y-m-d H:i:s") . "] $msg\n", FILE_APPEND);
// }

// function formatImageUrl($url) {
//     if (!is_string($url)) return $url;
//     $clean = stripslashes($url);
//     return str_replace(['\\/', '\\'], ['/', ''], trim($clean));
// }

// function mapStatus($status) {
//     $status = strtoupper(trim($status));
//     $map = [
//         "NS"=>"upcoming","1H"=>"live","HT"=>"live","2H"=>"live","ET"=>"live",
//         "BT"=>"live","PEN"=>"live","FT"=>"finished","AET"=>"finished","FT_PEN"=>"finished",
//         "PST"=>"postponed","SUSP"=>"suspended","INT"=>"suspended","ABD"=>"abandoned",
//         "CANC"=>"cancelled","AWD"=>"awarded","WO"=>"walkover"
//     ];
//     return $map[$status] ?? strtolower($status);
// }


// /**
//  * DYNAMIC TOKEN CALCULATOR
//  */
// function getMaxToken(array $batch, string $prompt = "", $maxLimit = 65000) {
//     $promptTokens = intval(strlen($prompt) / 4);
//     $matchTokens  = count($batch) * 2000;
//     return min($promptTokens + $matchTokens, $maxLimit);
// }

// /**
//  * Extract JSON
//  */
// function extractJsonArray($text) {
//     if (!is_string($text)) return false;

//     $text = preg_replace('/^```[a-zA-Z0-9]*\s*/m', '', $text);
//     $text = preg_replace('/```$/m', '', $text);
//     $text = trim($text);

//     $start = strpos($text, "[");
//     $end   = strrpos($text, "]");

//     if ($start !== false && $end !== false && $end > $start) {
//         $json = substr($text, $start, $end - $start + 1);
//         $arr = json_decode($json, true);
//         if (json_last_error() === JSON_ERROR_NONE) return $arr;
//     }

//     $arr2 = json_decode($text, true);
//     if (is_array($arr2)) return $arr2;

//     return false;
// }

// function normalizePrediction(array $item) {
//     $fields = [
//         "id","league","leagueLogo","status","date","prediction","stadium","valueBet",
//         "confident","pressureIndex","riskLevel","home","away","score",
//         "videoId","videourl","eventID","leagueID","xG"
//     ];
//     foreach ($fields as $f) $item[$f] = $item[$f] ?? "";

//     $item["leagueLogo"] = formatImageUrl($item["leagueLogo"]);

//     // HOME TEAM
//     $item["home"] = is_array($item["home"]) ? $item["home"] : [];
//     $item["home"]["team"] = $item["home"]["team"] ?? "";
//     $item["home"]["logo"] = formatImageUrl($item["home"]["logo"] ?? "");
//     $item["home"]["teamId"] = $item["home"]["teamId"] ?? "";
//     $item["home"]["player"] = $item["home"]["player"] ?? ["name"=>"", "image"=>""];
//     $item["home"]["player"]["image"] = formatImageUrl($item["home"]["player"]["image"] ?? "");

//     // AWAY TEAM
//     $item["away"] = is_array($item["away"]) ? $item["away"] : [];
//     $item["away"]["team"] = $item["away"]["team"] ?? "";
//     $item["away"]["logo"] = formatImageUrl($item["away"]["logo"] ?? "");
//     $item["away"]["teamId"] = $item["away"]["teamId"] ?? "";
//     $item["away"]["player"] = $item["away"]["player"] ?? ["name"=>"", "image"=>""];
//     $item["away"]["player"]["image"] = formatImageUrl($item["away"]["player"]["image"] ?? "");

//     // SCORE
//     if (!is_array($item["score"])) $item["score"] = [];
//     $item["score"]["home"] = $item["score"]["home"] ?? "";
//     $item["score"]["away"] = $item["score"]["away"] ?? "";

//     return $item;
// }

// // --------------------------------------------------
// // LOAD INPUT MATCHES — NOW LOAD ALL MATCHES!!!
// // --------------------------------------------------

// if (!file_exists($inputFile)) die("❌ weekmatch.json not found\n");

// $raw = json_decode(file_get_contents($inputFile), true);

// if (!$raw || !isset($raw["Football"]) || !is_array($raw["Football"])) {
//     die("❌ Invalid weekmatch.json format\n");
// }

// /**
//  * 🚀 **IMPORTANT CHANGE HERE**
//  * NO FILTERING — LOAD ALL MATCHES FROM THE FILE
//  */
// $matches = $raw["Football"];

// echo "✅ Loaded " . count($matches) . " matches\n";

// // --------------------------------------------------
// // BATCH PROCESSING
// // --------------------------------------------------

// $batches = array_chunk($matches, $batchSize);
// $allPredictions = [];

// foreach ($batches as $bIndex => $batch) {
//     echo "🔹 Processing batch ".($bIndex+1)." of ".count($batches)."\n";

//     $attempt = 0;
//     $success = false;

//     while ($attempt < $maxRetries && !$success) {
//         $attempt++;

//         // PROMPT
//         $prompt = "You are a world-class football prediction AI. 
// Analyze each match using RECENT FORM, injuries, head-to-head, tactics, odds, expected goals.
// Return ONLY PURE JSON as STRICTLY STRUCTURED (no explanations):

// [
// {
// \"id\": (same as input),
// \"league\": (same as input),
// \"leagueLogo\": (same as input),
// \"status\": (same as input),
// \"date\": (same as input),
// \"prediction\": (Home Win, Away Win, Draw, Over*, Under*, BTTS),
// \"stadium\": (same as input),
// \"valueBet\": (expected value),
// \"confident\": (percentage),
// \"pressureIndex\": (expected),
// \"riskLevel\": (Low, Medium, High),
// \"home\": {\"team\":..., \"logo\":..., \"teamId\":..., \"player\":{\"name\":...,\"image\":...}},
// \"away\": {\"team\":..., \"logo\":..., \"teamId\":..., \"player\":{\"name\":...,\"image\":...}},
// \"score\": {\"home\":...,\"away\":...},
// \"videoId\": \"\",
// \"videourl\": \"\",
// \"eventID\": (same),
// \"leagueID\": (same),
// \"xG\": (expected)
// }
// ]

// Matches:
// " . json_encode($batch, JSON_PRETTY_PRINT);

//         // DYNAMIC OUTPUT MAX TOKENS
//         $maxTokens = getMaxToken($batch, $prompt);

//         // REQUEST
//         $request = [
//             "contents"=>[
//                 [
//                     "role"=>"user",
//                     "parts"=>[["text"=>$prompt]]
//                 ]
//             ],
//             "generationConfig"=>[
//                 "temperature"=>0.0,
//                 "maxOutputTokens"=>$maxTokens
//             ]
//         ];

//         // CURL
//         $ch = curl_init("$endpoint?key=$apiKey");
//         curl_setopt($ch, CURLOPT_HTTPHEADER, ["Content-Type: application/json"]);
//         curl_setopt($ch, CURLOPT_POST, true);
//         curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($request));
//         curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
//         curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
//         $response = curl_exec($ch);
//         curl_close($ch);

//         // PARSE RESPONSE
//         $data = json_decode($response, true);

//         $rawText = $data["candidates"][0]["content"]["parts"][0]["text"] ?? "";
//         if (!$rawText) {
//             safeLog("INVALID RESPONSE batch #$bIndex attempt #$attempt: ".substr($response,0,300));
//             continue;
//         }

//         $jsonArr = extractJsonArray($rawText);

//         if ($jsonArr && is_array($jsonArr)) {
//             foreach ($jsonArr as $item) {
//                 if (is_array($item)) $allPredictions[] = normalizePrediction($item);
//             }
//             $success = true;
//         } else {
//             safeLog("FAILED JSON PARSE #$bIndex attempt #$attempt RAW: ".substr($rawText,0,300));
//         }

//         sleep($cooldown);
//     }

//     // FALLBACK
//     if (!$success) {
//         foreach ($batch as $m) {
//             $fallback = [
//                 "id"=>$m["id"]??"",
//                 "league"=>$m["league"]??"",
//                 "leagueLogo"=>formatImageUrl($m["leagueLogo"]??""),
//                 "status"=>"failed",
//                 "date"=>$m["date"]??"",
//                 "prediction"=>"",
//                 "stadium"=>$m["stadium"]??"",
//                 "valueBet"=>"",
//                 "confident"=>"",
//                 "pressureIndex"=>"",
//                 "riskLevel"=>"",
//                 "home"=>[
//                     "team"=>$m["home"]["team"]??"",
//                     "logo"=>formatImageUrl($m["home"]["logo"]??""),
//                     "teamId"=>$m["home"]["teamId"]??"",
//                     "player"=>[
//                         "name"=>$m["home"]["player"]["name"]??"",
//                         "image"=>formatImageUrl($m["home"]["player"]["image"]??"")
//                     ]
//                 ],
//                 "away"=>[
//                     "team"=>$m["away"]["team"]??"",
//                     "logo"=>formatImageUrl($m["away"]["logo"]??""),
//                     "teamId"=>$m["away"]["teamId"]??"",
//                     "player"=>[
//                         "name"=>$m["away"]["player"]["name"]??"",
//                         "image"=>formatImageUrl($m["away"]["player"]["image"]??"")
//                     ]
//                 ],
//                 "score"=>["home"=>"","away"=>""],
//                 "videoId"=>"",
//                 "videourl"=>"",
//                 "eventID"=>$m["eventID"]??$m["id"]??"",
//                 "leagueID"=>$m["leagueID"]??"",
//                 "xG"=>""
//             ];
//             $allPredictions[] = $fallback;
//         }
//     }
// }

// // --------------------------------------------------
// // SAVE OUTPUT
// // --------------------------------------------------

// file_put_contents($tempOutput, json_encode(["Football"=>$allPredictions], JSON_PRETTY_PRINT));
// rename($tempOutput, $outputFile);

// echo "🎉 DONE! Saved → $outputFile\n";

// // ........... GEMINI 2.5 FLASH END ...........



// // .......... CLOUDFARE FOOTBALL START HERE (ROBUST JSON PARSE)

// // Increase execution time to 5 minutes
// set_time_limit(300);

// // Cloudflare credentials & model
// $cfAccountId = 'a10d5a642a19e6dbe1684f7922217041';
// $cfApiToken  = 'cg54v4og7CxWNjl0orOyaA3Kln4K2lSPV19FQO_b';
// $model = "@cf/meta/llama-3.1-8b-instruct";

// // Files
// $inputFile = "weekmatch.json";
// $outputFile = "matchesResponse.json";

// // Max retries
// $maxRetries = 3;

// // ------------------------------
// // UTILITIES
// // ------------------------------
// function getMaxToken(array $batch, string $prompt = "", int $maxLimit = 7680) {
//     $promptLength = strlen($prompt);
//     $promptTokens = intval($promptLength / 4);
//     $matchTokens = count($batch) * 2000; // increased per match estimate
//     return min($promptTokens + $matchTokens, $maxLimit);
// }

// function logError(string $message, string $file = "error.log") {
//     file_put_contents($file, "[".date("Y-m-d H:i:s")."] $message\n", FILE_APPEND);
// }

// function formatImageUrl($url) {
//     if (!is_string($url)) return $url;
//     $clean = stripslashes($url);
//     $clean = str_replace(['\\/', '\\'], ['/', ''], $clean);
//     return trim($clean);
// }

// function extractJsonArray($text) {
//     $text = preg_replace('/^```[a-z]*\s*/im', '', $text);
//     $text = preg_replace('/```$/m', '', $text);

//     // Attempt to find valid JSON array
//     $start = strpos($text, "[");
//     $end = strrpos($text, "]");
//     if ($start !== false && $end !== false && $end > $start) {
//         $json = substr($text, $start, $end - $start + 1);
//         $data = json_decode($json, true);
//         if (is_array($data)) return $data;
//     }

//     // Fallback: try full decode
//     $data2 = json_decode($text, true);
//     if (is_array($data2)) return $data2;

//     return false;
// }

// function normalizePrediction(array $item) {
//     $fields = [
//         "id","league","leagueLogo","status","date","prediction","stadium","valueBet",
//         "confident","pressureIndex","riskLevel","home","away","score","videoId",
//         "videourl","eventID","leagueID","xG"
//     ];
//     foreach ($fields as $f) $item[$f] = $item[$f] ?? "";

//     if (!empty($item["leagueLogo"])) $item["leagueLogo"] = formatImageUrl($item["leagueLogo"]);

//     if (!is_array($item["home"])) $item["home"] = [];
//     $item["home"]["team"] = $item["home"]["team"] ?? "";
//     $item["home"]["logo"] = formatImageUrl($item["home"]["logo"] ?? "");
//     $item["home"]["teamId"] = $item["home"]["teamId"] ?? "";
//     $item["home"]["player"] = $item["home"]["player"] ?? ["name"=>"","image"=>""];
//     $item["home"]["player"]["name"] = $item["home"]["player"]["name"] ?? "";
//     $item["home"]["player"]["image"] = formatImageUrl($item["home"]["player"]["image"] ?? "");

//     if (!is_array($item["away"])) $item["away"] = [];
//     $item["away"]["team"] = $item["away"]["team"] ?? "";
//     $item["away"]["logo"] = formatImageUrl($item["away"]["logo"] ?? "");
//     $item["away"]["teamId"] = $item["away"]["teamId"] ?? "";
//     $item["away"]["player"] = $item["away"]["player"] ?? ["name"=>"","image"=>""];
//     $item["away"]["player"]["name"] = $item["away"]["player"]["name"] ?? "";
//     $item["away"]["player"]["image"] = formatImageUrl($item["away"]["player"]["image"] ?? "");

//     if (!is_array($item["score"])) $item["score"] = ["home"=>"-","away"=>"-"];
//     $item["score"]["home"] = $item["score"]["home"] ?? "-";
//     $item["score"]["away"] = $item["score"]["away"] ?? "-";

//     $item["videoId"] = $item["videoId"] ?? "";
//     $item["videourl"] = $item["videourl"] ?? "";
//     $item["xG"] = $item["xG"] ?? "";

//     return $item;
// }

// // ------------------------------
// // LOAD MATCHES
// // ------------------------------
// if (!file_exists($inputFile)) die("❌ weekmatch.json not found\n");
// $raw = json_decode(file_get_contents($inputFile), true);
// if (!$raw || !isset($raw["Football"]) || !is_array($raw["Football"])) {
//     die("❌ Invalid weekmatch.json format\n");
// }
// $matches = $raw["Football"];

// // ------------------------------
// // BATCH PROCESSING
// // ------------------------------
// $maxMatchesPerBatch = 2; // smaller batch to avoid truncation
// $batches = array_chunk($matches, $maxMatchesPerBatch);
// $allPredictions = [];

// foreach ($batches as $batchIndex => $batch) {
//     echo "Processing batch ".($batchIndex+1)." of ".count($batches)."\n";
//     $attempt = 0;
//     $success = false;

//     while ($attempt < $maxRetries && !$success) {
//         $attempt++;

//         // Encode batch safely
//         $batchClean = json_encode($batch, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

//         // PROMPT
//         $prompt = "You are a world-class football prediction AI. 
//             Analyze each match using RECENT FORM, injuries, head-to-head, tactics, odds, expected goals.
//             Return ONLY PURE JSON as STRICTLY STRUCTURED (no explanations):

//             [
//             {
//             \"id\": (same as input),
//             \"league\": (same as input),
//             \"leagueLogo\": (same as input),
//             \"status\": (same as input),
//             \"date\": (same as input),
//             \"prediction\": (Home Win, Away Win, Draw, Over*, Under*, BTTS) - take your time on this and give me the best that will never loose it may be btts, under, over, I mean the best outcome,
//             \"stadium\": (same as input),
//             \"valueBet\": (as expected),
//             \"confident\": (percentage),
//             \"pressureIndex\": (as expected),
//             \"riskLevel\": (Low, Medium, High),
//             \"odd\": (real odd from bookmakers),
//             \"home\": {\"team\": (same as input), \"logo\": (same as input), \"teamId\": (same as input), \"player\": {\"name\": (single player), \"image\": (full URL)}},
//             \"away\": {\"team\": (same as input), \"logo\": (same as input), \"teamId\": (same as input), \"player\": {\"name\": (single player), \"image\": (full URL)}},
//             \"score\": {\"home\": (same as input donot add score if not yet played), \"away\": (same as input donot add score if not yet played)},
//             \"videoId\": (video id or empty),
//             \"videourl\": (full youtube link),
//             \"eventID\": (same as input),
//             \"leagueID\": (same as input),
//             \"xG\": (as expected)
//             }
//             ]

//             Matches:
//             $batchClean";

//         $maxTokens = getMaxToken($batch, $prompt);

//         $payload = [
//             "messages" => [["role"=>"user","content"=>$prompt]],
//             "temperature" => 0.0,
//             "max_tokens" => $maxTokens
//         ];

//         $url = "https://api.cloudflare.com/client/v4/accounts/$cfAccountId/ai/run/$model";
//         $ch = curl_init($url);
//         curl_setopt($ch, CURLOPT_HTTPHEADER, [
//             "Content-Type: application/json",
//             "Authorization: Bearer $cfApiToken"
//         ]);
//         curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
//         curl_setopt($ch, CURLOPT_POST, true);
//         curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
//         curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);

//         $response = curl_exec($ch);
//         $curlErr = curl_error($ch);
//         curl_close($ch);

//         if ($curlErr) {
//             logError("cURL error batch #$batchIndex attempt #$attempt: ".$curlErr);
//             sleep(1);
//             continue;
//         }

//         $data = json_decode($response, true);
//         $rawText = $data["result"]["response"] ?? (is_string($data["result"]) ? $data["result"] : "");

//         echo "AI response length: ".strlen($rawText)."\n";

//         $jsonArray = extractJsonArray($rawText);

//         if ($jsonArray && is_array($jsonArray)) {
//             foreach ($jsonArray as $item) {
//                 if (is_array($item)) $allPredictions[] = normalizePrediction($item);
//             }
//             $success = true;
//         } else {
//             logError("⚠️ Failed to parse JSON batch #$batchIndex attempt #$attempt. Snippet: ".substr($rawText,0,500));
//             sleep(1);
//         }
//     }

//     // Fallback
//     if (!$success) {
//         foreach ($batch as $m) {
//             $allPredictions[] = [
//                 "id"=>$m["id"]??"",
//                 "league"=>$m["league"]??"",
//                 "leagueLogo"=>formatImageUrl($m["leagueLogo"]??""),
//                 "status"=>"failed",
//                 "date"=>$m["date"]??"",
//                 "prediction"=>"",
//                 "stadium"=>$m["stadium"]??"",
//                 "valueBet"=>"",
//                 "confident"=>"",
//                 "pressureIndex"=>"",
//                 "riskLevel"=>"",
//                 "home"=>[
//                     "team"=>$m["home"]["team"]??"",
//                     "logo"=>formatImageUrl($m["home"]["logo"]??""),
//                     "teamId"=>$m["home"]["teamId"]??"",
//                     "player"=>[
//                         "name"=>$m["home"]["player"]["name"]??"",
//                         "image"=>formatImageUrl($m["home"]["player"]["image"]??"")
//                     ]
//                 ],
//                 "away"=>[
//                     "team"=>$m["away"]["team"]??"",
//                     "logo"=>formatImageUrl($m["away"]["logo"]??""),
//                     "teamId"=>$m["away"]["teamId"]??"",
//                     "player"=>[
//                         "name"=>$m["away"]["player"]["name"]??"",
//                         "image"=>formatImageUrl($m["away"]["player"]["image"]??"")
//                     ]
//                 ],
//                 "score"=>["home"=>"-","away"=>"-"],
//                 "videoId"=>"",
//                 "videourl"=>"",
//                 "eventID"=>$m["eventID"]??($m["id"]??""),
//                 "leagueID"=>$m["leagueID"]??"",
//                 "xG"=>""
//             ];
//         }
//     }
// }

// // ------------------------------
// // SAVE RESULTS
// // ------------------------------
// file_put_contents($outputFile, json_encode(["Football"=>$allPredictions], JSON_PRETTY_PRINT));
// echo "✅ Predictions saved to $outputFile\n";

// // .......... CLOUDFARE ENDS HERE





// // --------------------------------------------------
// // GROQ AI – FINAL UPGRADE + DYNAMIC TOKENS + RATE-LIMIT HANDLING
// // --------------------------------------------------

// set_time_limit(300);

// $groqApiKey   = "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";
// $groqModel    = "llama-3.3-70b-versatile";
// $endpoint     = "https://api.groq.com/openai/v1/chat/completions";

// $inputFile    = "weekmatch.json";
// $outputFile   = "matchesResponse.json";
// $tempOutput   = "matchesResponse.tmp";
// $errorLogFile = "error.log";

// $batchSize    = 5;
// $maxRetries   = 3;
// $cooldown     = 2;


// // --------------------------------------------------
// // UTILITIES
// // --------------------------------------------------
// function safeLog($msg, $file="error.log") {
//     file_put_contents($file, "[".date("Y-m-d H:i:s")."] $msg\n", FILE_APPEND);
// }

// function formatImageUrl($url) {
//     if (!is_string($url)) return $url;
//     return str_replace(['\\/', '\\'], ['/', ''], trim(stripslashes($url)));
// }

// function extractJsonArray($text) {
//     if (!is_string($text)) return false;

//     // Strip markdown
//     $text = preg_replace('/^```[a-zA-Z0-9]*\s*/m', '', $text);
//     $text = preg_replace('/```$/m', '', $text);
//     $text = trim($text);

//     // Try extracting JSON array by first/last bracket
//     $start = strpos($text, "[");
//     $end   = strrpos($text, "]");
//     if ($start !== false && $end !== false) {
//         $candidate = substr($text, $start, $end - $start + 1);
//         $arr = json_decode($candidate, true);
//         if (json_last_error() === JSON_ERROR_NONE) return $arr;
//     }

//     // Try decoding directly
//     $arr2 = json_decode($text, true);
//     return (is_array($arr2)) ? $arr2 : false;
// }


// // --------------------------------------------------
// // DYNAMIC TOKEN CALCULATOR
// // --------------------------------------------------
// function getMaxToken(array $batch, string $prompt = "", $maxLimit = 28000) {
//     $promptTokens = intval(strlen($prompt) / 4);
//     $matchTokens  = count($batch) * 1800;
//     return min($promptTokens + $matchTokens, $maxLimit);
// }


// // --------------------------------------------------
// // NORMALIZER
// // --------------------------------------------------
// function normalizePrediction(array $item) {
//     $fields = [
//         "id","league","leagueLogo","status","date","prediction","stadium","valueBet",
//         "confident","pressureIndex","riskLevel","home","away","score",
//         "videoId","videourl","eventID","leagueID","xG"
//     ];
//     foreach ($fields as $f) $item[$f] = $item[$f] ?? "";

//     $item["leagueLogo"] = formatImageUrl($item["leagueLogo"]);

//     // HOME
//     $item["home"] = is_array($item["home"]) ? $item["home"] : [];
//     $item["home"]["team"]  = $item["home"]["team"] ?? "";
//     $item["home"]["logo"]  = formatImageUrl($item["home"]["logo"] ?? "");
//     $item["home"]["teamId"]= $item["home"]["teamId"] ?? "";
//     $item["home"]["player"] = $item["home"]["player"] ?? ["name"=>"","image"=>""];
//     $item["home"]["player"]["image"] = formatImageUrl($item["home"]["player"]["image"] ?? "");

//     // AWAY
//     $item["away"] = is_array($item["away"]) ? $item["away"] : [];
//     $item["away"]["team"]  = $item["away"]["team"] ?? "";
//     $item["away"]["logo"]  = formatImageUrl($item["away"]["logo"] ?? "");
//     $item["away"]["teamId"]= $item["away"]["teamId"] ?? "";
//     $item["away"]["player"] = $item["away"]["player"] ?? ["name"=>"","image"=>""];
//     $item["away"]["player"]["image"] = formatImageUrl($item["away"]["player"]["image"] ?? "");

//     // SCORE
//     if (!is_array($item["score"])) $item["score"] = [];
//     $item["score"]["home"] = $item["score"]["home"] ?? "";
//     $item["score"]["away"] = $item["score"]["away"] ?? "";

//     return $item;
// }


// // --------------------------------------------------
// // LOAD MATCHES
// // --------------------------------------------------
// if (!file_exists($inputFile)) die("❌ weekmatch.json not found\n");

// $raw = json_decode(file_get_contents($inputFile), true);
// if (!$raw || !isset($raw["Football"]) || !is_array($raw["Football"])) {
//     die("❌ Invalid input format\n");
// }

// $matches = $raw["Football"];
// echo "✅ Loaded ".count($matches)." matches\n";


// // --------------------------------------------------
// // BATCHING
// // --------------------------------------------------
// $batches = array_chunk($matches, $batchSize);
// $allPredictions = [];


// foreach ($batches as $bIndex => $batch) {
//     echo "🔹 Processing batch ".($bIndex+1)." of ".count($batches)."\n";

//     $attempt = 0;
//     $success = false;

//     while ($attempt < $maxRetries && !$success) {
//         $attempt++;

//         // PROMPT
//         $prompt = "You are a world-class football prediction AI. 
// Analyze each match using RECENT FORM, injuries, head-to-head, tactics, odds, expected goals.
// Return ONLY PURE JSON as STRICTLY STRUCTURED (no explanations):

// [
// {
// \"id\": (same as input),
// \"league\": (same as input),
// \"leagueLogo\": (same as input),
// \"status\": (real status from source),
// \"date\": (same as input),
// \"prediction\": (Home Win, Away Win, Draw, Over*, Under*, BTTS),
// \"stadium\": (same as input),
// \"valueBet\": (expected value),
// \"confident\": (percentage),
// \"pressureIndex\": (expected),
// \"riskLevel\": (Low, Medium, High),
// \"odd\": (real odd from bookmakers),
// \"home\": {\"team\":..., \"logo\":..., \"teamId\":..., \"player\":{\"name\":...,\"image\":...}},
// \"away\": {\"team\":..., \"logo\":..., \"teamId\":..., \"player\":{\"name\":...,\"image\":...}},
// \"score\": {\"home\":...,\"away\":...},
// \"videoId\": \"\",
// \"videourl\": \"\",
// \"eventID\": (same),
// \"leagueID\": (same),
// \"xG\": (expected)
// }
// ]

// Matches:
// " . json_encode($batch, JSON_PRETTY_PRINT);

//         $payload = [
//             "model" => $groqModel,
//             "temperature" => 0.0,
//             "max_tokens" => getMaxToken($batch, $prompt),
//             "messages" => [
//                 ["role" => "system", "content" => "You only output JSON. No extra text."],
//                 ["role" => "user", "content" => $prompt]
//             ]
//         ];

//         $ch = curl_init($endpoint);
//         curl_setopt_array($ch, [
//             CURLOPT_HTTPHEADER => [
//                 "Content-Type: application/json",
//                 "Authorization: Bearer $groqApiKey"
//             ],
//             CURLOPT_RETURNTRANSFER => true,
//             CURLOPT_POSTFIELDS => json_encode($payload)
//         ]);

//         $response = curl_exec($ch);
//         $err = curl_error($ch);
//         curl_close($ch);

//         if ($err) {
//             safeLog("cURL error batch $bIndex attempt $attempt: $err");
//             sleep(2);
//             continue;
//         }

//         $res = json_decode($response, true);

//         // --- If rate-limited ---
//         if (isset($res["error"]["message"])) {
//             $msg = $res["error"]["message"];
//             safeLog("RATE LIMIT: $msg");

//             if (preg_match('/try again in ([0-9\.]+)s/', $msg, $m)) {
//                 $wait = ceil($m[1]);
//                 echo "⏳ Waiting $wait seconds due to rate-limit…\n";
//                 sleep($wait);
//             } else {
//                 sleep(10);
//             }
//             continue;
//         }

//         $rawText = $res["choices"][0]["message"]["content"] ?? "";

//         $jsonArr = extractJsonArray($rawText);

//         if ($jsonArr) {
//             foreach ($jsonArr as $item) {
//                 if (is_array($item)) {
//                     $allPredictions[] = normalizePrediction($item);
//                 }
//             }
//             $success = true;
//         } else {
//             safeLog("Failed JSON batch $bIndex attempt $attempt snippet: ".substr($rawText,0,200));
//             sleep(2);
//         }
//     }

//     // fallback after all retries
//     if (!$success) {
//         foreach ($batch as $m) {
//             $allPredictions[] = [
//                 "id"=>$m["id"]??"",
//                 "league"=>$m["league"]??"",
//                 "leagueLogo"=>formatImageUrl($m["leagueLogo"]??""),
//                 "status"=>"failed",
//                 "date"=>$m["date"]??"",
//                 "prediction"=>"",
//                 "stadium"=>$m["stadium"]??"",
//                 "valueBet"=>"",
//                 "confident"=>"",
//                 "pressureIndex"=>"",
//                 "riskLevel"=>"",
//                 "home"=>$m["home"]??[],
//                 "away"=>$m["away"]??[],
//                 "score"=>["home"=>"","away"=>""],
//                 "videoId"=>"",
//                 "videourl"=>"",
//                 "eventID"=>$m["eventID"]??"",
//                 "leagueID"=>$m["leagueID"]??"",
//                 "xG"=>""
//             ];
//         }
//     }

//     sleep($cooldown);
// }


// // --------------------------------------------------
// // SAVE
// // --------------------------------------------------
// file_put_contents($tempOutput, json_encode(["Football"=>$allPredictions], JSON_PRETTY_PRINT));
// rename($tempOutput, $outputFile);

// echo "🎉 DONE! Saved to $outputFile\n";





// // GETTING ALL NEEDED DETAILS FOR CUSTOM PREDICTION AI GENERATION
// // --------------------------------------------------------------
// // CONFIG KEYS
// // --------------------------------------------------------------
// $tsdbApiKey     = "123"; // TheSportsDB key
// $geminiKey      = "AIzaSyA_BVxLJJzeFl7wAdcit0hEaIIKImAo6dw";
// $cloudflareAcc  = "a10d5a642a19e6dbe1684f7922217041";
// $cloudflareKey  = "cg54v4og7CxWNjl0orOyaA3Kln4K2lSPV19FQO_b";

// // --------------------------------------------------------------
// // HELPER FUNCTIONS
// // --------------------------------------------------------------
// function tsdbRequest($url) {
//     $response = @file_get_contents($url);
//     return json_decode($response, true);
// }

// function mapStatus($status, $default = "Not Started") {
//     $status = strtoupper(trim($status));
//     $map = [
//         "NS"=>"Not Started","TBA"=>"Not Started","SCHEDULED"=>"Not Started",
//         "1H"=>"First Half","HT"=>"Halftime","2H"=>"Second Half",
//         "ET"=>"Extra Time","BT"=>"Break Time","PEN"=>"Penalty Shootout",
//         "FT"=>"Full Time","AET"=>"After Extra Time","FT_PEN"=>"Full Time after Penalty",
//         "PST"=>"Postponed","SUSP"=>"Suspended","INT"=>"Interrupted",
//         "ABD"=>"Abandoned","CANC"=>"Cancelled","AWD"=>"Awarded","WO"=>"Walkover"
//     ];
//     return $map[$status] ?? $default;
// }

// function getLeagueLogo($leagueId, $tsdbApiKey) {
//     if (!$leagueId) return "";
//     $url = "https://www.thesportsdb.com/api/v1/json/$tsdbApiKey/lookupleague.php?id=$leagueId";
//     $data = tsdbRequest($url);
//     return $data['leagues'][0]['strBadge'] ?? "";
// }

// function getTeamPlayers($teamId, $tsdbApiKey) {
//     if (!$teamId) return [];
//     $url = "https://www.thesportsdb.com/api/v1/json/$tsdbApiKey/lookupplayers.php?id=$teamId";
//     $data = tsdbRequest($url);
//     $players = [];
//     if (!empty($data['player'])) {
//         foreach ($data['player'] as $p) {
//             $players[] = [
//                 "name" => $p['strPlayer'] ?? "",
//                 "position" => $p['strPosition'] ?? "",
//                 "injured" => false
//             ];
//         }
//     }
//     return array_slice($players, 0, 5); // top 5 players
// }

// function getRecentForm($teamId, $tsdbApiKey) {
//     if (!$teamId) return ["last_5_matches"=>[], "goals_scored"=>[], "goals_conceded"=>[]];
//     $url = "https://www.thesportsdb.com/api/v1/json/$tsdbApiKey/eventslast.php?id=$teamId";
//     $data = tsdbRequest($url);
//     $last5 = array_slice($data['results'] ?? [], 0, 5);
//     $form = ["last_5_matches"=>[], "goals_scored"=>[], "goals_conceded"=>[]];

//     foreach ($last5 as $m) {
//         $isHome = ($m['idHomeTeam'] ?? "") == $teamId;
//         $homeScore = (int)($m['intHomeScore'] ?? 0);
//         $awayScore = (int)($m['intAwayScore'] ?? 0);
//         $form['last_5_matches'][] = $isHome
//             ? ($homeScore > $awayScore ? "W" : ($homeScore == $awayScore ? "D" : "L"))
//             : ($awayScore > $homeScore ? "W" : ($awayScore == $homeScore ? "D" : "L"));
//         $form['goals_scored'][] = $isHome ? $homeScore : $awayScore;
//         $form['goals_conceded'][] = $isHome ? $awayScore : $homeScore;
//     }

//     // pad to 5 matches if less
//     while(count($form['last_5_matches']) < 5) {
//         $form['last_5_matches'][] = "-";
//         $form['goals_scored'][] = 0;
//         $form['goals_conceded'][] = 0;
//     }
//     return $form;
// }

// function getHeadToHead($homeId, $awayId, $tsdbApiKey) {
//     if (!$homeId || !$awayId) return [];
//     $url = "https://www.thesportsdb.com/api/v1/json/$tsdbApiKey/eventsheadtohead.php?h=$homeId&a=$awayId";
//     $data = tsdbRequest($url);
//     $h2h = [];
//     foreach ($data['head2head'] ?? [] as $m) {
//         $h2h[] = [
//             "date" => $m['dateEvent'] ?? "",
//             "home_team" => $m['strHomeTeam'] ?? "",
//             "away_team" => $m['strAwayTeam'] ?? "",
//             "home_score" => (int)($m['intHomeScore'] ?? 0),
//             "away_score" => (int)($m['intAwayScore'] ?? 0)
//         ];
//     }
//     return $h2h;
// }

// function tsdbBadgeFallback($teamName, $tsdbApiKey) {
//     // Attempt to fetch team badge dynamically
//     if (!$teamName) return "";
//     $url = "https://www.thesportsdb.com/api/v1/json/$tsdbApiKey/searchteams.php?t=".urlencode($teamName);
//     $data = tsdbRequest($url);
//     return $data['teams'][0]['strTeamBadge'] ?? "";
// }

// // --------------------------------------------------------------
// // 1. FETCH ALL MATCHES
// // --------------------------------------------------------------
// $leagueIds = [4329, 4335]; // Example league IDs
// $allMatches = [];

// foreach ($leagueIds as $leagueId) {
//     $apiUrl = "https://www.thesportsdb.com/api/v1/json/$tsdbApiKey/eventsnextleague.php?id=$leagueId";
//     $matchesRaw = tsdbRequest($apiUrl);
//     if (empty($matchesRaw['events'])) continue;

//     foreach ($matchesRaw['events'] as $match) {
//         $homeId = $match["idHomeTeam"] ?? "";
//         $awayId = $match["idAwayTeam"] ?? "";

//         $allMatches[] = [
//             "match_id" => $match["idEvent"] ?? "",
//             "league" => [
//                 "id" => $match["idLeague"] ?? "",
//                 "name" => $match["strLeague"] ?? "",
//                 "logo" => getLeagueLogo($match["idLeague"] ?? "", $tsdbApiKey)
//             ],
//             "date" => ($match["dateEvent"] ?? "") . "T" . ($match["strTime"] ?? "00:00:00"),
//             "status" => mapStatus($match["strStatus"] ?? ""),
//             "stadium" => $match["strVenue"] ?? "",
//             "home" => [
//                 "team" => $match["strHomeTeam"] ?? "",
//                 "team_id" => $homeId,
//                 "logo" => tsdbBadgeFallback($match["strHomeTeam"] ?? "", $tsdbApiKey),
//                 "recent_form" => getRecentForm($homeId, $tsdbApiKey),
//                 "home_away_stats" => [],
//                 "key_players" => getTeamPlayers($homeId, $tsdbApiKey)
//             ],
//             "away" => [
//                 "team" => $match["strAwayTeam"] ?? "",
//                 "team_id" => $awayId,
//                 "logo" => tsdbBadgeFallback($match["strAwayTeam"] ?? "", $tsdbApiKey),
//                 "recent_form" => getRecentForm($awayId, $tsdbApiKey),
//                 "home_away_stats" => [],
//                 "key_players" => getTeamPlayers($awayId, $tsdbApiKey)
//             ],
//             "head_to_head" => getHeadToHead($homeId, $awayId, $tsdbApiKey),
//             "environment" => [],
//             "odds" => [],
//             "predictions" => [
//                 "win" => ["home"=>null,"draw"=>null,"away"=>null],
//                 "btts" => null,
//                 "confidence_scores" => ["home"=>null,"draw"=>null,"away"=>null,"btts"=>null],
//                 "notes" => ""
//             ]
//         ];
//     }
// }

// // --------------------------------------------------------------
// // 2. SAVE TO JSON
// // --------------------------------------------------------------
// file_put_contents("weekmatch.json", json_encode($allMatches, JSON_PRETTY_PRINT));
// echo "All matches saved to weekmatch.json\n";

// // --------------------------------------------------------------
// // 3. LOAD JSON & AI PREDICTION PIPELINE
// // --------------------------------------------------------------
// $jsonFile = "weekmatch.json";
// $allMatches = json_decode(file_get_contents($jsonFile), true);

// function askGemini($geminiKey, $match) {
//     $prompt = "Analyze the match:\n".json_encode($match, JSON_PRETTY_PRINT)."\nReturn STRICT JSON ONLY {\"raw_prediction\": \"...\", \"reason\": \"...\"}";
//     $payload = ["contents"=>[["parts"=>[["text"=>$prompt]]]]];
//     $url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=$geminiKey";
//     $ch = curl_init($url);
//     curl_setopt_array($ch, [
//         CURLOPT_POST => true,
//         CURLOPT_HTTPHEADER => ["Content-Type: application/json"],
//         CURLOPT_POSTFIELDS => json_encode($payload),
//         CURLOPT_RETURNTRANSFER => true
//     ]);
//     $response = curl_exec($ch);
//     curl_close($ch);
//     return json_decode($response, true);
// }

// function askCloudflare($cloudflareAcc, $cloudflareKey, $geminiOutput) {
//     $prompt = "Validate Gemini prediction:\n".json_encode($geminiOutput, JSON_PRETTY_PRINT)."\nReturn STRICT JSON ONLY {\"final_prediction\": \"...\", \"confidence\": \"high|medium|low\"}";
//     $url = "https://api.cloudflare.com/client/v4/accounts/$cloudflareAcc/ai/run/@cf/meta/llama-3.1-70b-instruct";
//     $payload = ["input"=>$prompt];
//     $ch = curl_init($url);
//     curl_setopt_array($ch, [
//         CURLOPT_POST => true,
//         CURLOPT_HTTPHEADER => [
//             "Content-Type: application/json",
//             "Authorization: Bearer $cloudflareKey"
//         ],
//         CURLOPT_POSTFIELDS => json_encode($payload),
//         CURLOPT_RETURNTRANSFER => true
//     ]);
//     $response = curl_exec($ch);
//     curl_close($ch);
//     return json_decode($response, true);
// }

// // --------------------------------------------------------------
// // 4. PROCESS MATCHES
// // --------------------------------------------------------------
// $finalOutput = [];
// foreach ($allMatches as $match) {
//     $g = askGemini($geminiKey, $match);
//     $geminiText = $g["candidates"][0]["content"]["parts"][0]["text"] ?? "{}";
//     $geminiJson = json_decode($geminiText, true) ?: ["raw_prediction"=>"Unknown","reason"=>"Failed to parse Gemini output"];

//     $c = askCloudflare($cloudflareAcc, $cloudflareKey, $geminiJson);
//     $cloudText = $c["result"]["response"] ?? "{}";
//     $finalJson = json_decode($cloudText, true) ?: ["final_prediction"=>"Unknown","confidence"=>"low"];

//     $finalOutput[] = [
//         "match_id" => $match["match_id"] ?? "",
//         "league" => $match["league"]["name"] ?? "",
//         "date" => $match["date"] ?? "",
//         "home_team" => $match["home"]["team"] ?? "",
//         "away_team" => $match["away"]["team"] ?? "",
//         "gemini_raw" => $geminiJson["raw_prediction"] ?? "Unknown",
//         "final_prediction" => $finalJson["final_prediction"] ?? "Unknown",
//         "confidence" => $finalJson["confidence"] ?? "low"
//     ];
// }

// // --------------------------------------------------------------
// // 5. OUTPUT FINAL JSON
// // --------------------------------------------------------------
// header("Content-Type: application/json");
// echo json_encode($finalOutput, JSON_PRETTY_PRINT);













// // BASKETBALL

// // .......... CLOUDFARE START HERE (ROBUST JSON PARSE)

// Increase execution time to 5 minutes
set_time_limit(300);

// ------------------------------
// CLOUDFLARE CONFIG
// ------------------------------
$cfAccountId = 'a10d5a642a19e6dbe1684f7922217041';
$cfApiToken  = 'cg54v4og7CxWNjl0orOyaA3Kln4K2lSPV19FQO_b';
$model       = "@cf/meta/llama-3.1-8b-instruct";

// Files
$inputFile  = "weekmatch.json";
$outputFile = "matchesResponse.json";

// Max retries
$maxRetries = 3;

// ------------------------------
// UTILITIES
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

function normalizePrediction(array $item) {
    $fields = [
        "id","league","leagueLogo","status","date","prediction","stadium",
        "valueBet","confident","pressureIndex","riskLevel",
        "home","away","score","eventID","leagueID","expectedPoints"
    ];

    foreach ($fields as $f) $item[$f] = $item[$f] ?? "";

    $item["leagueLogo"] = formatImageUrl($item["leagueLogo"]);

    foreach (["home","away"] as $side) {
        if (!is_array($item[$side])) $item[$side] = [];
        $item[$side]["team"]   = $item[$side]["team"]   ?? "";
        $item[$side]["logo"]   = formatImageUrl($item[$side]["logo"] ?? "");
        $item[$side]["teamId"] = $item[$side]["teamId"] ?? "";
        $item[$side]["player"] = $item[$side]["player"] ?? ["name"=>"","image"=>""];
    }

    if (!is_array($item["score"])) {
        $item["score"] = ["home"=>"","away"=>""];
    }

    return $item;
}

// ------------------------------
// LOAD MATCHES (AUTO SPORT DETECT)
// ------------------------------
if (!file_exists($inputFile)) die("❌ weekmatch.json not found\n");

$raw = json_decode(file_get_contents($inputFile), true);

if (isset($raw["Basketball"])) {
    $sportKey = "Basketball";
} elseif (isset($raw["Football"])) {
    $sportKey = "Football";
} else {
    die("❌ No supported sport found\n");
}

$matches = $raw[$sportKey];
echo "Detected sport: $sportKey\n";

// ------------------------------
// BATCH PROCESSING
// ------------------------------
$maxMatchesPerBatch = 2;
$batches = array_chunk($matches, $maxMatchesPerBatch);
$allPredictions = [];

foreach ($batches as $batchIndex => $batch) {

    echo "Processing batch ".($batchIndex+1)." of ".count($batches)."\n";
    $attempt = 0;
    $success = false;

    while ($attempt < $maxRetries && !$success) {
        $attempt++;

        $batchClean = json_encode($batch, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

        // ------------------------------
        // MULTI-SPORT AI PROMPT (BASKETBALL OPTIMIZED)
        // ------------------------------
        $prompt = "
            You are a professional multi-sport match prediction AI.

            Sport: $sportKey

            Your task:
            Analyze each match objectively using ONLY the provided data.
            DO NOT invent tactics, formations, weather, or unavailable statistics.

            Use these factors when available:
            - recent team form (last matches)
            - head-to-head history
            - home vs away performance
            - points scored and conceded averages
            - offensive vs defensive efficiency
            - player availability (injuries, absences)
            - venue advantage (home court)

            Important rules:
            - For Basketball, assume games are played INDOORS unless stated otherwise.
            - Do NOT guess coaching tactics or play styles.
            - If a data point is missing, ignore it.
            - Prefer statistical trends over narrative.

            Prediction rules for Basketball:
            - Choose ONLY ONE main outcome:
            • Home Win
            • Away Win
            - Additionally provide:
            • Over or Under (based on expected total points)
            • Expected score range (not exact score)

            Return ONLY valid JSON.
            NO explanations.
            NO markdown.
            NO extra text.

            --------------------------------
            JSON RESPONSE FORMAT (ARRAY):
            --------------------------------

            [
            {
                \"id\": \"same as input\",
                \"league\": \"same as input\",
                \"leagueLogo\": \"same as input\",
                \"status\": \"same as input\",
                \"date\": \"same as input\",

                \"prediction\": \"Home Win | Away Win | Draw\",
                \"secondaryMarket\": \"Over | Under\",
                \"expectedScoreRange\": \"e.g. 112–118\",

                \"stadium\": \"same as input venue\",
                \"courtType\": \"indoor | outdoor | inferred\",

                \"valueBet\": \"short statistical insight only\",
                \"confidence\": \"percentage (0–100)\",

                \"pressureIndex\": \"Low | Medium | High\",
                \"riskLevel\": \"Low | Medium | High\",

                \"home\": {
                \"team\": \"same as input\",
                \"logo\": \"same as input\",
                \"teamId\": \"same as input\",
                \"keyPlayer\": { \"name\": \"player name\", \"image\": \"\" }
                },

                \"away\": {
                \"team\": \"same as input\",
                \"logo\": \"same as input\",
                \"teamId\": \"same as input\",
                \"keyPlayer\": { \"name\": \"player name\", \"image\": \"\" }
                },

                \"score\": {
                \"home\": \"only if match finished, else empty string\",
                \"away\": \"only if match finished, else empty string\"
                },

                \"eventID\": \"same as input\",
                \"leagueID\": \"same as input\",
                \"expectedPoints\": \"projected total points\"
            }
            ]

            --------------------------------
            MATCH DATA:
            --------------------------------
            $batchClean
        ";


        $payload = [
            "messages" => [
                [
                    "role" => "system",
                    "content" => "
                        You are a professional multi-sport match analysis AI.

                        Strict rules:
                        - If you cannot determine a confident prediction, choose the statistically safer outcome.
                        - Set confidence below 55% when data is weak or incomplete.
                        - Do NOT invent tactics, formations, or unavailable statistics.
                        - Ignore missing data instead of guessing.
                        - Prefer statistical trends over narrative.
                        - For Basketball, assume games are played indoors unless explicitly stated.
                        - Return ONLY valid JSON.
                        - NO explanations.
                        - NO markdown.
                        - NO extra text.
                    "
                ],
                [
                    "role" => "user",
                    "content" => $prompt
                ]
            ],
            "temperature" => 0.0,
            "max_tokens" => getMaxToken($batch, $prompt)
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
        $curlErr  = curl_error($ch);
        curl_close($ch);

        if ($curlErr) {
            logError("cURL error batch #$batchIndex attempt #$attempt: $curlErr");
            sleep(1);
            continue;
        }

        $data    = json_decode($response, true);
        $rawText = $data["result"]["response"] ?? "";

        $jsonArray = extractJsonArray($rawText);

        if ($jsonArray) {
            foreach ($jsonArray as $item) {
                $allPredictions[] = normalizePrediction($item);
            }
            $success = true;
        } else {
            logError("JSON parse failed batch #$batchIndex attempt #$attempt");
            sleep(1);
        }
    }
}

// ------------------------------
// SAVE RESULTS (BY SPORT)
// ------------------------------
file_put_contents(
    $outputFile,
    json_encode([$sportKey => $allPredictions], JSON_PRETTY_PRINT)
);

echo "✅ Predictions saved to $outputFile\n";

// .......... CLOUDFARE ENDS HERE
