<?php
// //......... GEMINI AI START HERE 
// /**
//  * Estimate maxOutputTokens for Gemini API based on batch size and prompt length
//  *
//  * @param array $batch Array of matches
//  * @param string $prompt The prompt text
//  * @param int $maxLimit Maximum tokens allowed by API
//  * @return int
//  */
// function getMaxToken(array $batch, string $prompt = "", $maxLimit = 2000) {
//     // Rough estimate: 1 token ≈ 4 characters
//     $promptLength = strlen($prompt);
//     $promptTokens = intval($promptLength / 4);

//     // Each match approx 150 tokens
//     $matchTokens = count($batch) * 6000;

//     $estimated = $promptTokens + $matchTokens;

//     // Never exceed API limit
//     return min($estimated, $maxLimit);
// }

// /**
//  * Log messages or errors to a log file
//  *
//  * @param string $message The message or error to log
//  * @param string $file Optional log file path (default: "error.log")
//  * @return void
//  */
// function logError(string $message, string $file = "error.log") {
//     $timestamp = date("Y-m-d H:i:s");
//     $logLine = "[$timestamp] $message\n";
//     file_put_contents($file, $logLine, FILE_APPEND);
// }


// $apiKey = "AIzaSyA_BVxLJJzeFl7wAdcit0hEaIIKImAo6dw";
// $endpoint = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent"; // 'OR' gemini-2.0-flash-lite
// $inputFile = "weekmatch.json";
// $outputFile = "matchesResponse.json";
// $maxRetries = 3;

// // Load weekmatch.json
// if (!file_exists($inputFile)) die("❌ weekmatch.json not found\n");

// $raw = json_decode(file_get_contents($inputFile), true);

// if (!$raw || !isset($raw["Football"]) || !is_array($raw["Football"])) {
//     die("❌ Invalid format: weekmatch.json must contain { \"Football\": [ ... ] }\n");
// }

// // FIX: load only the real matches array
// $matches = $raw["Football"];

// // Correct batching
// $batches = array_chunk($matches, 5);

// $allPredictions = [];

// // Extract JSON array from AI text
// function extractJsonArray($text) {
//     // Remove Markdown code fences like ```json or ```
//     $text = preg_replace('/^```[a-z]*\s*/i', '', $text); // Remove opening ```
//     $text = preg_replace('/```$/', '', $text);           // Remove closing ```

//     // Find first [ and last ] in cleaned text
//     $start = strpos($text, "[");
//     $end   = strrpos($text, "]");
//     if ($start !== false && $end !== false && $end > $start) {
//         $json = substr($text, $start, $end - $start + 1);
//         $data = json_decode($json, true);
//         if (is_array($data)) return $data;
//     }
//     return false;
// }


// // Process each batch
// foreach ($batches as $batchIndex => $batch) {
//     $attempt = 0;
//     $success = false;

//     while ($attempt < 3 && !$success) {
//         $attempt++;

//         // ------------------------------
//         // PROMPT FOR GEMINI
//         // ------------------------------
//         $prompt = "You are a world-class football prediction AI. 
//         For each match below, analyze relevant data (recent form, injuries, head-to-head, tactics, betting odds, expected goals).
//         Use only the JSON format below. DO NOT rewrite team logos — use the input logos.

//         [
//             {
//                 \"id\": (same as input),
//                 \"league\": (same as input),
//                 \"leagueLogo\": (same as input),
//                 \"status\": (same as input),
//                 \"date\": (same as input),
//                 \"prediction\": (Home Win, Away Win, Draw, Over*, Under*, BTTS),
//                 \"stadium\": (same as input),
//                 \"value bet\" : (as expected),
//                 \"confident\" : (percentage),
//                 \"pressure index\" : (as expected),
//                 \"risk level\" : (Low, Medium, High),
//                 \"home\": {
//                     \"team\": (same as input),
//                     \"logo\": (json_decode(same as input), true),
//                     \"teamId\": (same as input),
//                     \"player\": {\"name\": (single player), \"image\": (json_decode(full url), true)}
//                 },
//                 \"away\": {
//                     \"team\": (same as input),
//                     \"logo\": (json_decode(same as input), true),
//                     \"teamId\": (same as input),
//                     {\"name\": (single player), \"image\": (json_decode(full url), true)}
//                 },
//                 \"score\": {\"home\": (same as input), \"away\": (same as input)},
//                 \"videoId\": (video id or empty),
//                 \"videourl\": (full youtube link),
//                 \"eventID\": (same as input),
//                 \"leagueID\": (same as input),
//                 \"xG\": (as expected)
//             }
//         ]

//         Matches:
//         " . json_encode($batch, JSON_PRETTY_PRINT);
//         // ---------------------------------------------------
//         $maxTokens = getMaxToken($batch, $prompt);
        
//         $request = [
//             "contents" => [
//                 [
//                     "role" => "user",
//                     "parts" => [["text" => $prompt]]
//                 ]
//             ],
//             "generationConfig" => [
//                 "temperature" => 0.0, // BEFORE 0.4
//                 "maxOutputTokens" => $maxTokens //1500
//             ]
//         ];

//         $ch = curl_init($endpoint);
//         curl_setopt($ch, CURLOPT_HTTPHEADER, [
//             "Content-Type: application/json",
//             "x-goog-api-key: $apiKey"
//         ]);
//         curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
//         curl_setopt($ch, CURLOPT_POST, true);
//         curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($request));
//         curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);

//         $response = curl_exec($ch);
//         curl_close($ch);

//         $data = json_decode($response, true);

//         if (!isset($data["candidates"][0]["content"]["parts"][0]["text"])) {
//             logError("⚠️ API returned invalid response for batch #$batchIndex. Response: " . substr($response, 0, 500));
//             continue;
//         }

//         $rawText = $data["candidates"][0]["content"]["parts"][0]["text"];
//         $jsonArray = extractJsonArray($rawText);

//         if ($jsonArray) {
//             $allPredictions = array_merge($allPredictions, $jsonArray);
//             $success = true;
//         } else {
//             logError("⚠️ Failed to parse JSON on attempt #$attempt for batch #$batchIndex. Raw text: " . substr($rawText, 0, 500));;
//             sleep(1);
//         }
//     }

//     if (!$success) {
//         // Fallback if AI always fails
//         foreach ($batch as $m) {
//             $allPredictions[] = [
//                 "id" => $m["id"] ?? null,
//                 "league" => $m["league"] ?? "",
//                 "leagueLogo" => $m["leagueLogo"] ?? "",
//                 "status" => "failed",
//                 "date" => $m["date"] ?? "",
//                 "prediction" => "",
//                 "home" => $m["home"] ?? ["team" => "", "logo" => json_decode("")],
//                 "away" => $m["away"] ?? ["team" => "", "logo" => json_decode("")],
//                 "score" => ["home" => "-", "away" => "-"],
//                 "videoId" => "",
//                 "xG" => ""
//             ];
//         }
//     }
// }

// // Save output
// file_put_contents($outputFile, json_encode(["Football" => $allPredictions], JSON_PRETTY_PRINT));

// echo "✅ Predictions saved to $outputFile\n";

//  // ......... GEMINI ENDS HERE 





// // ........ GROQ AI START HERE

// // -------------- GROQ AI CONFIG ------------------
// // set_time_limit(300); // Increase execution time to 5 minutes
// $groqApiKey = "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"; 
// $groqModel  = "llama-3.3-70b-versatile";
// $endpoint   = "https://api.groq.com/openai/v1/chat/completions";

// $inputFile  = "weekmatch.json";
// $outputFile = "matchesResponse.json";
// $maxRetries = 5;

// // ------------------------------
// // UTILITIES
// // ------------------------------
// function getMaxToken(array $batch, string $prompt = "", $maxLimit = 2000) {
//     $promptTokens = intval(strlen($prompt) / 4);
//     $matchTokens  = count($batch) * 150;
//     return min($promptTokens + $matchTokens, $maxLimit);
// }

// function logError(string $message, string $file = "error.log") {
//     $timestamp = date("Y-m-d H:i:s");
//     file_put_contents($file, "[$timestamp] $message\n", FILE_APPEND);
// }

// function extractJsonArray($text) {
//     $start = strpos($text, "[");
//     $end   = strrpos($text, "]");
//     if ($start !== false && $end !== false) {
//         $json = substr($text, $start, $end - $start + 1);
//         $data = json_decode($json, true);
//         if (is_array($data)) return $data;
//     }
//     return false;
// }

// // ------------------------------
// // LOAD MATCHES
// // ------------------------------
// if (!file_exists($inputFile)) die("❌ weekmatch.json not found\n");

// $raw = json_decode(file_get_contents($inputFile), true);

// if (!$raw || !isset($raw["Football"]) || !is_array($raw["Football"])) {
//     die("❌ Invalid format: weekmatch.json must contain { \"Football\": [ ... ] }\n");
// }

// $matches = $raw["Football"];

// // ------------------------------
// // BATCHING (5 MATCHES PER REQUEST)
// // ------------------------------
// $batches = array_chunk($matches, 5);
// $allPredictions = [];

// // ------------------------------
// // PROCESS EACH BATCH
// // ------------------------------
// foreach ($batches as $batchIndex => $batch) {
//     $attempt = 0;
//     $success = false;

//     while ($attempt < $maxRetries && !$success) {
//         $attempt++;

//         // ------------------------------
//         // PROMPT FOR GROQ
//         // ------------------------------
//         $prompt = "
//             You are a world-class football prediction AI.

//             Analyze each match using:
//             - recent form
//             - injuries / suspensions
//             - expected goals (xG)
//             - head-to-head
//             - tactics
//             - probability models

//             Return ONLY a pure JSON array. No text, no explaination.

//             Format:
//             [
//             {
//                 \"id\": (same as input),
//                 \"league\": (same as input),
//                 \"leagueLogo\": (same as input),
//                 \"status\": (same as input),
//                 \"date\": (same as input),
//                 \"prediction\": (Home Win, Away Win, Draw, Over*, Under*, BTTS) - pick the best amoung all just one,
//                 \"stadium\": (same as input),
//                 \"value bet\" : (as expected),
//                 \"confident\" : (in percentage of 100),
//                 \"pressure index\" : (as expected),
//                 \"risk level\" : (Low, Medium, high) - choose one base on the choosen prediction,
//                 \"home\": {
//                     \"team\": (same as input),
//                     \"logo\": (same as input),
//                     \"teamId\": (same as input),
//                     \"player\": {
//                         \"name\": (a single player nname),
//                         \"image\": (the player image full url)
//                     }
//                 },
//                 \"away\": {
//                     \"team\": (same as input),
//                     \"logo\": (same as input),
//                     \"teamId\": (same as input),
//                     \"player\": {
//                         \"name\": (a single player name),
//                         \"image\": (a single player png image full url)
//                     }
//                 },
//                 \"score\": {
//                     \"home\": (same as input),
//                     \"away\": (same as input)
//                 },
//                 \"videoId\": (a video id string or empty if not),
//                 \"videourl\" : (a full youtube url link),
//                 \"eventID\": (same as input),
//                 \"leagueID\": (same as input),
//                 \"xG\": (as expected)
//             }
//             ]

//             Matches:
//             " . json_encode($batch, JSON_PRETTY_PRINT);

//         $maxTokens = getMaxToken($batch, $prompt);

//         // ------------------------------
//         // GROQ PAYLOAD
//         // ------------------------------
//         $payload = [
//             "model" => $groqModel,
//             "temperature" => 0.1,
//             "max_tokens" => $maxTokens,
//             "messages" => [
//                 ["role" => "system", "content" => $prompt],
//                 ["role" => "user",   "content" => "Return only JSON array"]
//             ]
//         ];

//         // ------------------------------
//         // SEND TO GROQ
//         // ------------------------------
//         $ch = curl_init($endpoint);
//         curl_setopt($ch, CURLOPT_HTTPHEADER, [
//             "Content-Type: application/json",
//             "Authorization: Bearer $groqApiKey"
//         ]);
//         curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
//         curl_setopt($ch, CURLOPT_POST, true);
//         curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));

//         $response = curl_exec($ch);
//         curl_close($ch);

//         $data = json_decode($response, true);

//         if (!isset($data["choices"][0]["message"]["content"])) {
//             logError("⚠️ GROQ invalid response for batch #$batchIndex: " . substr($response, 0, 300));
//             continue;
//         }

//         $rawText = $data["choices"][0]["message"]["content"];
//         $jsonArray = extractJsonArray($rawText);

//         if ($jsonArray) {
//             $allPredictions = array_merge($allPredictions, $jsonArray);
//             $success = true;
//         } else {
//             logError("⚠️ Failed to parse JSON attempt #$attempt for batch #$batchIndex. Raw: " . substr($rawText, 0, 300));
//             sleep(1);
//         }
//     }

//     // ------------------------------
//     // IF GROQ FAILED AFTER RETRIES
//     // ------------------------------
//     if (!$success) {
//         foreach ($batch as $m) {
//             $allPredictions[] = [
//                 "id" => $m["id"] ?? null,
//                 "league" => $m["league"] ?? "",
//                 "leagueLogo" => $m["leagueLogo"] ?? "",
//                 "status" => "failed",
//                 "date" => $m["date"] ?? "",
//                 "prediction" => "",
//                 "home" => $m["home"] ?? ["team" => "", "logo" => ""],
//                 "away" => $m["away"] ?? ["team" => "", "logo" => ""],
//                 "score" => ["home" => "-", "away" => "-"],
//                 "videoId" => "",
//                 "xG" => ""
//             ];
//         }
//     }
// }

// // ------------------------------
// // SAVE RESULTS
// // ------------------------------
// file_put_contents($outputFile, json_encode(["Football" => $allPredictions], JSON_PRETTY_PRINT));

// echo "✅ GROQ Predictions saved to $outputFile\n";

// // ........ GROQ AI ENDS HERE


// // ......... CLOUDFARE START HERE

// $cfAccountId = 'a10d5a642a19e6dbe1684f7922217041';  // Your Cloudflare Account ID
// $cfApiToken  = 'cg54v4og7CxWNjl0orOyaA3Kln4K2lSPV19FQO_b'; // Your Workers AI API Token
// $model = "@cf/meta/llama-3.1-8b-instruct";

// $inputFile = "weekmatch.json";
// $outputFile = "matchesResponse.json";
// $maxRetries = 3;

// // ------------------------------
// // UTILITIES
// // ------------------------------
// function getMaxToken(array $batch, string $prompt = "", $maxLimit = 2000) {
//     $promptLength = strlen($prompt);
//     $promptTokens = intval($promptLength / 4);
//     $matchTokens = count($batch) * 150;
//     return min($promptTokens + $matchTokens, $maxLimit);
// }

// function logError(string $message, string $file = "error.log") {
//     $timestamp = date("Y-m-d H:i:s");
//     file_put_contents($file, "[$timestamp] $message\n", FILE_APPEND);
// }

// function extractJsonArray($text) {
//     $start = strpos($text, "[");
//     $end = strrpos($text, "]");
//     if ($start !== false && $end !== false) {
//         $json = substr($text, $start, $end - $start + 1);
//         $data = json_decode($json, true);
//         if (is_array($data)) return $data;
//     }
//     return false;
// }

// // ------------------------------
// // LOAD MATCHES
// // ------------------------------
// if (!file_exists($inputFile)) die("❌ weekmatch.json not found\n");
// $raw = json_decode(file_get_contents($inputFile), true);
// if (!$raw || !isset($raw["Football"]) || !is_array($raw["Football"])) {
//     die("❌ Invalid format: weekmatch.json must contain { \"Football\": [ ... ] }\n");
// }
// $matches = $raw["Football"];

// // ------------------------------
// // BATCHING
// // ------------------------------
// $batches = array_chunk($matches, 5);
// $allPredictions = [];

// // ------------------------------
// // PROCESS BATCHES
// // ------------------------------
// foreach ($batches as $batchIndex => $batch) {
//     $attempt = 0;
//     $success = false;

//     while ($attempt < $maxRetries && !$success) {
//         $attempt++;

//         // ------------------------------
//         // PROMPT
//         // ------------------------------
//         $prompt = "You are a world-class football prediction AI. 
//             For each match listed below, analyze all relevant data including: 
//             - recent form, injuries, suspensions, and player availability
//             - head-to-head statistics
//             - tactical style and team strategies
//             - public comments and expert opinions
//             - betting odds and expected value
//             - expected goals (xG)

//             Generate the most accurate PREDICTION for each match. Use only the following JSON array format. DO NOT include any explanations, extra text, or notes:

//             [
//             {
//                 \"id\": (same as input),
//                 \"league\": (same as input),
//                 \"leagueLogo\": (same as input),
//                 \"status\": (same as input),
//                 \"date\": (same as input),
//                 \"prediction\": (Home Win, Away Win, Draw, Over*, Under*, BTTS) - pick the best amoung all just one,
//                 \"stadium\": (same as input),
//                 \"value bet\" : (as expected),
//                 \"confident\" : (in percentage of 100),
//                 \"pressure index\" : (as expected),
//                 \"risk level\" : (Low, Medium, high) - choose one base on the choosen prediction,
//                 \"home\": {
//                     \"team\": (same as input),
//                     \"logo\": (same as input),
//                     \"teamId\": (same as input),
//                     \"player\": {
//                         \"name\": (a single player nname),
//                         \"image\": (the player image full url)
//                     }
//                 },
//                 \"away\": {
//                     \"team\": (same as input),
//                     \"logo\": (same as input),
//                     \"teamId\": (same as input),
//                     \"player\": {
//                         \"name\": (a single player name),
//                         \"image\": (the player image full url)
//                     }
//                 },
//                 \"score\": {
//                     \"home\": (same as input),
//                     \"away\": (same as input)
//                 },
//                 \"videoId\": (a video id string or empty if not),
//                 \"videourl\" : (a full youtube url link),
//                 \"eventID\": (same as input),
//                 \"leagueID\": (same as input),
//                 \"xG\": (as expected)
//             }
//             ]

//             Matches:
//             " . json_encode($batch, JSON_PRETTY_PRINT);

//         $maxTokens = getMaxToken($batch, $prompt);

//         $payload = [
//             "messages" => [
//                 ["role" => "system", "content" => $prompt],
//                 ["role" => "user", "content" => "Please provide predictions in JSON format"]
//             ],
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

//         $response = curl_exec($ch);
//         curl_close($ch);

//         $data = json_decode($response, true);

//         if (!isset($data["result"]["response"])) {
//             logError("⚠️ Cloudflare AI returned invalid response for batch #$batchIndex. Raw: " . substr($response, 0, 500));
//             continue;
//         }

//         $rawText = $data["result"]["response"];
//         $jsonArray = extractJsonArray($rawText);

//         if ($jsonArray) {
//             $allPredictions = array_merge($allPredictions, $jsonArray);
//             $success = true;
//         } else {
//             logError("⚠️ Failed to parse JSON on attempt #$attempt for batch #$batchIndex. Raw: " . substr($rawText, 0, 500));
//             sleep(1);
//         }
//     }

//     if (!$success) {
//         foreach ($batch as $m) {
//             $allPredictions[] = [
//                 "id" => $m["id"] ?? null,
//                 "league" => $m["league"] ?? "",
//                 "leagueLogo" => $m["leagueLogo"] ?? "",
//                 "status" => "failed",
//                 "date" => $m["date"] ?? "",
//                 "prediction" => "",
//                 "home" => $m["home"] ?? ["team" => "", "logo" => ""],
//                 "away" => $m["away"] ?? ["team" => "", "logo" => ""],
//                 "score" => ["home" => "-", "away" => "-"],
//                 "videoId" => "",
//                 "xG" => ""
//             ];
//         }
//     }
// }

// // ------------------------------
// // SAVE RESULTS
// // ------------------------------
// file_put_contents($outputFile, json_encode(["Football" => $allPredictions], JSON_PRETTY_PRINT));
// echo "✅ Predictions saved to $outputFile\n";

// // .......... CLOUDFARE ENDS HERE 



// // ....... OPENAI API START HERE

// ini_set('display_errors', 1);
// error_reporting(E_ALL);

// // ----------------------------
// // SETTINGS
// // ----------------------------
// $openaiApiKey = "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"; // Replace with your key
// $url = "https://api.openai.com/v1/chat/completions";

// // ----------------------------
// // PROMPT
// // ----------------------------
// $payload = [
//     "model" => "gpt-3.5-turbo",
//     "messages" => [
//         ["role" => "user", "content" => "Say hello, my friend."]
//     ],
//     "temperature" => 0.0,
//     "max_tokens" => 50
// ];

// // ----------------------------
// // SEND REQUEST
// // ----------------------------
// $ch = curl_init($url);
// curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
// curl_setopt($ch, CURLOPT_POST, true);
// curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
// curl_setopt($ch, CURLOPT_HTTPHEADER, [
//     "Content-Type: application/json",
//     "Authorization: Bearer $openaiApiKey"
// ]);

// $response = curl_exec($ch);

// if (curl_errno($ch)) {
//     echo "❌ Curl error: " . curl_error($ch);
//     curl_close($ch);
//     exit;
// }

// curl_close($ch);

// // ----------------------------
// // DISPLAY RESPONSE
// // ----------------------------
// $data = json_decode($response, true);

// if ($data === null) {
//     echo "❌ Failed to decode JSON. Raw response:\n";
//     var_dump($response);
// } else {
//     echo "✅ Full response:\n<pre>";
//     print_r($data); // <-- always inspect full response first
//     echo "</pre>";

//     // Check if choices exist before accessing
//     if (isset($data['choices'][0]['message']['content'])) {
//         echo "✅ GPT says:\n<pre>";
//         echo $data['choices'][0]['message']['content'];
//         echo "</pre>";
//     } else if (isset($data['error']['message'])) {
//         // OpenAI sometimes returns an error object
//         echo "❌ OpenAI API error: " . $data['error']['message'];
//     } else {
//         echo "❌ Unexpected response structure. Check the full response above.";
//     }
// }

// // ...... OPENAI API ENDS HERE 













// // .......... HANGING FACE START HERE 

// ini_set('display_errors', 1);
// error_reporting(E_ALL);

// /*
// |----------------------------------------------------------------------
// | SETTINGS
// |----------------------------------------------------------------------
// */
// $hfToken   = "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"; // Your HuggingFace token
// $hfModel   = "openai/gpt-oss-120b:fastest";           // Working free model
// $url       = "https://router.huggingface.co/v1/chat/completions";

// $inputFile  = "weekmatch.json";
// $outputFile = "matchesResponse.json";
// $maxRetries = 3;
// $batchSize  = 1; // safest: 1 match per request

// /*
// |----------------------------------------------------------------------
// | UTILITIES
// |----------------------------------------------------------------------
// */
// function getMaxToken(array $batch, string $prompt = "", $maxLimit = 2000) {
//     $promptTokens = intval(strlen($prompt) / 4);
//     $matchTokens  = count($batch) * 120;
//     return min($promptTokens + $matchTokens, $maxLimit);
// }

// function logError(string $msg, string $file = "error.log") {
//     file_put_contents($file, "[".date("Y-m-d H:i:s")."] $msg\n", FILE_APPEND);
// }

// /**
//  * Extract JSON array from model response even if extra text is present
//  */
// function extractJson(string $text) {
//     $start = strpos($text, "[");
//     $end   = strrpos($text, "]");
//     if ($start !== false && $end !== false) {
//         $json = substr($text, $start, $end - $start + 1);
//         $data = json_decode($json, true);
//         return is_array($data) ? $data : false;
//     }
//     return false;
// }

// /*
// |----------------------------------------------------------------------
// | LOAD weekmatch.json
// |----------------------------------------------------------------------
// */
// if (!file_exists($inputFile)) die("❌ weekmatch.json does not exist\n");
// $data = json_decode(file_get_contents($inputFile), true);

// if (!$data || !isset($data["Football"]) || !is_array($data["Football"])) {
//     die("❌ weekmatch.json must contain: { \"Football\": [ ... ] }\n");
// }
// $matches = $data["Football"];

// /*
// |----------------------------------------------------------------------
// | BATCHING
// |----------------------------------------------------------------------
// */
// $batches = array_chunk($matches, $batchSize);
// $allPredictions = [];

// /*
// |----------------------------------------------------------------------
// | PROCESS EACH BATCH WITH RETRIES
// |----------------------------------------------------------------------
// */
// foreach ($batches as $batchIndex => $batch) {
//     $attempt = 0;
//     $success = false;

//     while ($attempt < $maxRetries && !$success) {
//         $attempt++;

//         /*
//         |------------------------------------------------------------------
//         | PROMPT
//         |------------------------------------------------------------------
//         */
//         $prompt = "You are a world-class football prediction AI. 
//             For each match listed below, analyze all relevant data including: 
//             - recent form, injuries, suspensions, and player availability
//             - head-to-head statistics
//             - tactical style and team strategies
//             - public comments and expert opinions
//             - betting odds and expected value
//             - expected goals (xG)

//             Generate the most accurate PREDICTION for each match. Use only the following JSON array format. DO NOT include any explanations, extra text, or notes:

//             [
//             {
//             \"id\": (same as input),
//             \"league\": (same as input),
//             \"leagueLogo\": (same as input),
//             \"status\": (start, upcoming or finished),
//             \"date\": (same as input),
//             \"prediction\": (best bet: 'Home Win', 'Away Win', 'Draw', 'Over*', 'Under*', 'BTTS'),
//             \"home\": { \"team\": (from input), \"logo\": (from input) },
//             \"away\": { \"team\": (from input), \"logo\": (from input) },
//             \"score\": { \"home\": number, \"away\": number },
//             \"videoId\": (youtube video id or empty if not found),
//             \"xG\": (expected goals total as number)
//             }
//             ]

//             Matches:
//             " . json_encode($batch, JSON_PRETTY_PRINT);

//         $maxTokens = getMaxToken($batch, $prompt);

//         $payload = [
//             "model" => $hfModel,
//             "messages" => [
//                 ["role" => "user", "content" => $prompt]
//             ],
//             "temperature" => 0.0,
//             "max_tokens" => $maxTokens
//         ];

//         /*
//         |------------------------------------------------------------------
//         | SEND TO HUGGINGFACE
//         |------------------------------------------------------------------
//         */
//         $ch = curl_init($url);
//         curl_setopt($ch, CURLOPT_HTTPHEADER, [
//             "Content-Type: application/json",
//             "Authorization: Bearer $hfToken"
//         ]);
//         curl_setopt($ch, CURLOPT_POST, true);
//         curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
//         curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));

//         $response = curl_exec($ch);

//         if (curl_errno($ch)) {
//             logError("Curl error: " . curl_error($ch));
//             curl_close($ch);
//             break;
//         }

//         curl_close($ch);

//         $json = json_decode($response, true);

//         if (!isset($json["choices"][0]["message"]["content"])) {
//             logError("Invalid HF response for batch #$batchIndex. RAW: $response");
//             continue;
//         }

//         $rawText = trim($json["choices"][0]["message"]["content"]);
//         $parsed  = extractJson($rawText);

//         if ($parsed) {
//             $allPredictions = array_merge($allPredictions, $parsed);
//             $success = true;
//         } else {
//             logError("JSON parse failed batch #$batchIndex attempt #$attempt RAW: $rawText");
//         }
//     }

//     /*
//     |------------------------------------------------------------------
//     | IF FAILED AFTER RETRIES → RETURN FALLBACK
//     |------------------------------------------------------------------
//     */
//     if (!$success) {
//         foreach ($batch as $m) {
//             $allPredictions[] = [
//                 "id"         => $m["id"] ?? null,
//                 "league"     => $m["league"] ?? "",
//                 "leagueLogo" => $m["leagueLogo"] ?? "",
//                 "status"     => "failed",
//                 "date"       => $m["date"] ?? "",
//                 "prediction" => "",
//                 "home"       => $m["home"] ?? ["team" => "", "logo" => ""],
//                 "away"       => $m["away"] ?? ["team" => "", "logo" => ""],
//                 "score"      => ["home" => "-", "away" => "-"],
//                 "videoId"    => "",
//                 "xG"         => ""
//             ];
//         }
//     }
// }

// /*
// |----------------------------------------------------------------------
// | SAVE RESULTS
// |----------------------------------------------------------------------
// */
// file_put_contents($outputFile, json_encode(["Football" => $allPredictions], JSON_PRETTY_PRINT));

// echo "✅ Predictions saved to $outputFile\n";

// // ...... HANGING FACE ENDS HERE




// ALL THESE ARRE PAID AI VERSION 

// // .......... OPEN ROUTER START HERE 
// $openrouterApiKey = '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';  
// $model = 'gemini-pro';  // example — you can change to any model you want that's supported

// $inputFile = "weekmatch.json";
// $outputFile = "matchesResponse.json";
// $maxRetries = 3;

// // ---------------- Utility functions ----------------
// function getMaxToken(array $batch, string $prompt = "", $maxLimit = 2000) {
//     $promptLength = strlen($prompt);
//     $promptTokens = intval($promptLength / 4);
//     $matchTokens = count($batch) * 200;
//     return min($promptTokens + $matchTokens, $maxLimit);
// }

// function logError(string $message, string $file = "error.log") {
//     $timestamp = date("Y-m-d H:i:s");
//     file_put_contents($file, "[$timestamp] $message\n", FILE_APPEND);
// }

// function extractJsonArray($text) {
//     $start = strpos($text, "[");
//     $end = strrpos($text, "]");
//     if ($start !== false && $end !== false) {
//         $json = substr($text, $start, $end - $start + 1);
//         $data = json_decode($json, true);
//         if (is_array($data)) return $data;
//     }
//     return false;
// }

// function safePrediction() {
//     return [
//         "Home Win" => 1,
//         "Away Win" => 2,
//         "Draw" => 0,
//         "Over*" => 2,
//         "Under*" => 1,
//         "BTTS" => 1,
//         "Andicap" => "0.5"
//     ];
// }

// // ---------------- Load matches ----------------
// if (!file_exists($inputFile)) die("❌ weekmatch.json not found\n");
// $raw = json_decode(file_get_contents($inputFile), true);
// if (!$raw || !isset($raw["Football"]) || !is_array($raw["Football"])) {
//     die("❌ Invalid format: weekmatch.json must contain { \"Football\": [ ... ] }\n");
// }
// $matches = $raw["Football"];

// // ---------------- Batch ----------------
// $batches = array_chunk($matches, 5);
// $allPredictions = [];

// // ---------------- Process each batch ----------------
// foreach ($batches as $batchIndex => $batch) {
//     $attempt = 0;
//     $success = false;

//     while ($attempt < $maxRetries && !$success) {
//         $attempt++;

//         // ---------------- Prompt ----------------
//         $prompt = "You are a world-class football prediction AI.
//             For each match listed below, provide predictions for all markets: Home Win, Away Win, Draw, Over*, Under*, BTTS, Andicap.
//             Do NOT include explanations or extra text, ONLY a JSON array using this schema:

//             [
//             {
//             \"id\": ..., 
//             \"league\": ..., 
//             \"leagueLogo\": ..., 
//             \"status\": ..., 
//             \"date\": ...,
//             \"prediction\": {
//             \"Home Win\": ..., 
//             \"Away Win\": ..., 
//             \"Draw\": ..., 
//             \"Over*\": ..., 
//             \"Under*\": ..., 
//             \"BTTS\": ..., 
//             \"Andicap\": ...
//             },
//             \"home\": { \"team\": ..., \"logo\": ... },
//             \"away\": { \"team\": ..., \"logo\": ... },
//             \"score\": { \"home\": number, \"away\": number },
//             \"videoId\": (string or empty),
//             \"xG\": number
//             }
//             ]

//             Matches:
//             " . json_encode($batch, JSON_PRETTY_PRINT);

//         $maxTokens = getMaxToken($batch, $prompt);

//         // ---------------- Build request ----------------
//         $payload = [
//             "model" => $model,
//             "messages" => [
//                 [
//                     "role" => "user",
//                     "content" => $prompt
//                 ]
//             ],
//             "temperature" => 0.0, // deterministic output
//             "max_tokens" => $maxTokens
//         ];

//         $url = "https://openrouter.ai/api/v1/chat/completions";

//         $ch = curl_init($url);
//         curl_setopt($ch, CURLOPT_HTTPHEADER, [
//             "Content-Type: application/json",
//             "Authorization: Bearer $openrouterApiKey"
//         ]);
//         curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
//         curl_setopt($ch, CURLOPT_POST, true);
//         curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));

//         $response = curl_exec($ch);
//         curl_close($ch);

//         $data = json_decode($response, true);

//         if (!isset($data["choices"][0]["message"]["content"])) {
//             logError("⚠️ OpenRouter response invalid for batch #$batchIndex. Raw: " . substr($response, 0, 500));
//             continue;
//         }

//         $rawText = $data["choices"][0]["message"]["content"];
//         $jsonArray = extractJsonArray($rawText);

//         if ($jsonArray) {
//             $allPredictions = array_merge($allPredictions, $jsonArray);
//             $success = true;
//         } else {
//             logError("⚠️ Failed to parse JSON on attempt #$attempt for batch #$batchIndex. Raw: " . substr($rawText, 0, 500));
//             // fallback
//             foreach ($batch as $m) {
//                 $allPredictions[] = [
//                     "id" => $m["id"] ?? null,
//                     "league" => $m["league"] ?? "",
//                     "leagueLogo" => $m["leagueLogo"] ?? "",
//                     "status" => "upcoming",
//                     "date" => $m["date"] ?? "",
//                     "prediction" => safePrediction(),
//                     "home" => $m["home"] ?? ["team" => "", "logo" => ""],
//                     "away" => $m["away"] ?? ["team" => "", "logo" => ""],
//                     "score" => ["home" => 0, "away" => 0],
//                     "videoId" => "",
//                     "xG" => 0
//                 ];
//             }
//             $success = true;
//         }
//     }
// }

// // ---------------- Save output ----------------
// file_put_contents($outputFile, json_encode(["Football" => $allPredictions], JSON_PRETTY_PRINT));
// echo "✅ Predictions saved to $outputFile\n";

// // ...... OPEN ROUTER ENDS HERE 




// // DEEPSEEK AI 
// function deepSeekJson(array $matches, string $model = "deepseek-reasoner") {
//     $deepSeekApiKey = 'sk-c396d11e687f4844877453a793387085';
//     $endpoint = "https://api.deepseek.com/chat/completions"; // Correct endpoint

//     // Build the system prompt
//     $systemPrompt = "You are a world-class football prediction AI. 
// Analyze each match and return ONLY a JSON array, no extra text. 
// Use the format:
// [
// {
//     \"id\": (from input),
//     \"league\": (from input),
//     \"leagueLogo\": (from input),
//     \"status\": (start, upcoming or finished),
//     \"date\": (from input),
//     \"prediction\": (Home Win, Away Win, Draw, Over*, Under*, BTTS),
//     \"home\": {\"team\": (from input), \"logo\": (from input)},
//     \"away\": {\"team\": (from input), \"logo\": (from input)},
//     \"score\": {\"home\": number, \"away\": number},
//     \"videoId\": \"\",
//     \"xG\": number
// }
// ]";

//     $messages = [
//         ["role" => "system", "content" => $systemPrompt],
//         ["role" => "user", "content" => json_encode($matches)]
//     ];

//     $payload = [
//         "model" => $model,
//         "messages" => $messages,
//         "temperature" => 0.4,
//         "max_tokens" => 2000,
//         "stream" => false
//     ];

//     $ch = curl_init($endpoint);
//     curl_setopt($ch, CURLOPT_HTTPHEADER, [
//         "Content-Type: application/json",
//         "Authorization: Bearer $deepSeekApiKey"
//     ]);
//     curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
//     curl_setopt($ch, CURLOPT_POST, true);
//     curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));

//     $response = curl_exec($ch);
//     $data = json_decode($response, true);
//     curl_close($ch);

//     // Extract output
//     if (isset($data["choices"][0]["message"]["content"])) {
//         $json = json_decode($data["choices"][0]["message"]["content"], true);
//         return is_array($json) ? $json : ["error" => "Invalid JSON returned", "raw" => $data["choices"][0]["message"]["content"]];
//     }

//     return ["error" => "No output from DeepSeek", "raw_response" => $data];
// }

// // Example usage
// $matches = [
//     [
//         "id" => 106,
//         "league" => "Champions League",
//         "leagueLogo" => "https://upload.wikimedia.org/wikipedia/en/b/bf/UEFA_Champions_League_logo_2.svg",
//         "status" => "Finished",
//         "date" => "2025-11-17 20:00:00",
//         "home" => ["team" => "Chelsea", "logo" => "https://upload.wikimedia.org/wikipedia/en/c/cc/Chelsea_FC.svg"],
//         "away" => ["team" => "Barcelona", "logo" => "https://upload.wikimedia.org/wikipedia/en/4/47/FC_Barcelona_%28crest%29.svg"]
//     ]
// ];

// $result = deepSeekJson($matches);
// print_r($result);










// //......... GEMINI AI START HERE 

// /**
//  * Estimate maxOutputTokens for Gemini API based on batch size and prompt length
//  *
//  * @param array $batch Array of matches
//  * @param string $prompt The prompt text
//  * @param int $maxLimit Maximum tokens allowed by API
//  * @return int
//  */
// function getMaxToken(array $batch, string $prompt = "", $maxLimit = 4000) {
//     // Rough estimate: 1 token ≈ 4 characters
//     $promptLength = strlen($prompt);
//     $promptTokens = intval($promptLength / 4);

//     // Each match approx 250 tokens
//     $matchTokens = count($batch) * 250;

//     $estimated = $promptTokens + $matchTokens;

//     // Never exceed API limit
//     return min($estimated, $maxLimit);
// }

// /**
//  * Log messages or errors to a log file
//  *
//  * @param string $message The message or error to log
//  * @param string $file Optional log file path (default: "error.log")
//  * @return void
//  */
// function logError(string $message, string $file = "error.log") {
//     $timestamp = date("Y-m-d H:i:s");
//     $logLine = "[$timestamp] $message\n";
//     file_put_contents($file, $logLine, FILE_APPEND);
// }

// $apiKey = "AIzaSyA_BVxLJJzeFl7wAdcit0hEaIIKImAo6dw";
// $endpoint = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";
// $inputFile = "weekmatch.json";
// $outputFile = "matchesResponse.json";

// // Load weekmatch.json
// if (!file_exists($inputFile)) die("❌ weekmatch.json not found\n");

// $raw = json_decode(file_get_contents($inputFile), true);

// if (!$raw || !isset($raw["Football"]) || !is_array($raw["Football"])) {
//     die("❌ Invalid format: weekmatch.json must contain { \"Football\": [ ... ] }\n");
// }

// // Extract matches array
// $matches = $raw["Football"];

// // Batch matches
// $batches = array_chunk($matches, 5);

// $allPredictions = [];

// // Extract JSON array from AI text
// function extractJsonArray($text) {
//     // Remove Markdown code fences like ```json or ```
//     $text = preg_replace('/^```[a-z]*\s*/i', '', $text);
//     $text = preg_replace('/```$/', '', $text);

//     // Find first [ and last ] in cleaned text
//     $start = strpos($text, "[");
//     $end   = strrpos($text, "]");
//     if ($start !== false && $end !== false && $end > $start) {
//         $json = substr($text, $start, $end - $start + 1);
//         $data = json_decode($json, true);
//         if (is_array($data)) return $data;
//     }
//     return false;
// }

// // Process each batch
// foreach ($batches as $batchIndex => $batch) {
//     $attempt = 0;
//     $success = false;

//     while ($attempt < 3 && !$success) {
//         $attempt++;

//         // ------------------------------
//         // PROMPT FOR GEMINI
//         // ------------------------------
//         $prompt = "You are a world-class football prediction AI. 
//                 For each match below, analyze relevant data (recent form, injuries, head-to-head, tactics, betting odds, expected goals).
//                 Use only the JSON format below. DO NOT modify team logos — use the input logos exactly.

//                 [
//                 {
//                         \"id\": (same as input),
//                         \"league\": (same as input),
//                         \"leagueLogo\": (same as input),
//                         \"status\": (same as input),
//                         \"date\": (same as input),
//                         \"prediction\": (Home Win, Away Win, Draw, Over*, Under*, BTTS),
//                         \"stadium\": (same as input),
//                         \"value bet\": (as expected),
//                         \"confident\": (percentage),
//                         \"pressure index\": (as expected),
//                         \"risk level\": (Low, Medium, High),
//                         \"home\": {
//                         \"team\": (same as input),
//                         \"logo\": (use input logo),
//                         \"teamId\": (same as input),
//                         \"player\": {\"name\": (single player), \"image\": (full URL)}
//                         },
//                         \"away\": {
//                         \"team\": (same as input),
//                         \"logo\": (use input logo),
//                         \"teamId\": (same as input),
//                         \"player\": {\"name\": (single player), \"image\": (full URL)}
//                         },
//                         \"score\": {\"home\": (same as input), \"away\": (same as input)},
//                         \"videoId\": (video id or empty),
//                         \"videourl\": (full youtube link),
//                         \"eventID\": (same as input),
//                         \"leagueID\": (same as input),
//                         \"xG\": (as expected)
//                 }
//                 ]

//                 Matches:
//                 " . json_encode($batch, JSON_PRETTY_PRINT);

//         $maxTokens = getMaxToken($batch, $prompt);

//         $request = [
//             "contents" => [
//                 [
//                     "role" => "user",
//                     "parts" => [["text" => $prompt]]
//                 ]
//             ],
//             "generationConfig" => [
//                 "temperature" => 0.0,
//                 "maxOutputTokens" => $maxTokens
//             ]
//         ];

//         $ch = curl_init($endpoint);
//         curl_setopt($ch, CURLOPT_HTTPHEADER, [
//             "Content-Type: application/json",
//             "x-goog-api-key: $apiKey"
//         ]);
//         curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
//         curl_setopt($ch, CURLOPT_POST, true);
//         curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($request));
//         curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);

//         $response = curl_exec($ch);
//         curl_close($ch);

//         $data = json_decode($response, true);

//         if (!isset($data["candidates"][0]["content"]["parts"][0]["text"])) {
//             logError("⚠️ API returned invalid response for batch #$batchIndex. Response: " . substr($response, 0, 500));
//             continue;
//         }

//         $rawText = $data["candidates"][0]["content"]["parts"][0]["text"];
//         $jsonArray = extractJsonArray($rawText);

//         if ($jsonArray) {
//             $allPredictions = array_merge($allPredictions, $jsonArray);
//             $success = true;
//         } else {
//             logError("⚠️ Failed to parse JSON on attempt #$attempt for batch #$batchIndex. Raw text: " . substr($rawText, 0, 500));
//             sleep(1);
//         }
//     }

//     if (!$success) {
//         // Fallback if AI always fails
//         foreach ($batch as $m) {
//             $allPredictions[] = [
//                 "id" => $m["id"] ?? null,
//                 "league" => $m["league"] ?? "",
//                 "leagueLogo" => $m["leagueLogo"] ?? "",
//                 "status" => "failed",
//                 "date" => $m["date"] ?? "",
//                 "prediction" => "",
//                 "home" => [
//                     "team" => $m["home"]["team"] ?? "",
//                     "logo" => $m["home"]["logo"] ?? "",
//                     "teamId" => $m["home"]["teamId"] ?? "",
//                     "player" => [
//                         "name" => $m["home"]["player"]["name"] ?? "",
//                         "image" => $m["home"]["player"]["image"] ?? ""
//                     ]
//                 ],
//                 "away" => [
//                     "team" => $m["away"]["team"] ?? "",
//                     "logo" => $m["away"]["logo"] ?? "",
//                     "teamId" => $m["away"]["teamId"] ?? "",
//                     "player" => [
//                         "name" => $m["away"]["player"]["name"] ?? "",
//                         "image" => $m["away"]["player"]["image"] ?? ""
//                     ]
//                 ],
//                 "score" => ["home" => "-", "away" => "-"],
//                 "videoId" => "",
//                 "xG" => ""
//             ];
//         }
//     }
// }

// // Save output
// file_put_contents($outputFile, json_encode(["Football" => $allPredictions], JSON_PRETTY_PRINT));

// echo "✅ Predictions saved to $outputFile\n";















// // ...... USE FROM HERE ................................

// // ......... GEMINI AI 2.0 START HERE 200 + batches
// /**
//  * Estimate maxOutputTokens for Gemini API based on batch size and prompt length
//  *
//  * @param array $batch Array of matches
//  * @param string $prompt The prompt text
//  * @param int $maxLimit Maximum tokens allowed by API
//  * @return int
//  */
// function getMaxToken(array $batch, string $prompt = "", $maxLimit = 4000) {
//     // Rough estimate: 1 token ≈ 4 characters
//     $promptLength = strlen($prompt);
//     $promptTokens = intval($promptLength / 4);

//     // Each match approx 250 tokens
//     $matchTokens = count($batch) * 250;

//     $estimated = $promptTokens + $matchTokens;

//     // Never exceed API limit
//     return min($estimated, $maxLimit);
// }

// /**
//  * Log messages or errors to a log file
//  *
//  * @param string $message The message or error to log
//  * @param string $file Optional log file path (default: "error.log")
//  * @return void
//  */
// function logError(string $message, string $file = "error.log") {
//     $timestamp = date("Y-m-d H:i:s");
//     $logLine = "[$timestamp] $message\n";
//     file_put_contents($file, $logLine, FILE_APPEND);
// }

// set_time_limit(300); // Increase execution time to 5 minutes
// $apiKey = "AIzaSyA_BVxLJJzeFl7wAdcit0hEaIIKImAo6dw";
// $endpoint = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";
// $inputFile = "weekmatch.json";
// $outputFile = "matchesResponse.json";

// // Load weekmatch.json
// if (!file_exists($inputFile)) die("❌ weekmatch.json not found\n");

// $raw = json_decode(file_get_contents($inputFile), true);

// if (!$raw || !isset($raw["Football"]) || !is_array($raw["Football"])) {
//     die("❌ Invalid format: weekmatch.json must contain { \"Football\": [ ... ] }\n");
// }

// // Extract matches array
// $matches = $raw["Football"];

// // Automatic batching for large datasets
// $maxMatchesPerBatch = 5; // safe for Gemini
// $batches = array_chunk($matches, $maxMatchesPerBatch);

// $allPredictions = [];

// /**
//  * Extract JSON array from AI response text
//  */
// function extractJsonArray($text) {
//     // Remove Markdown code fences
//     $text = preg_replace('/^```[a-z]*\s*/i', '', $text);
//     $text = preg_replace('/```$/', '', $text);

//     // Find first [ and last ]
//     $start = strpos($text, "[");
//     $end   = strrpos($text, "]");
//     if ($start !== false && $end !== false && $end > $start) {
//         $json = substr($text, $start, $end - $start + 1);
//         $data = json_decode($json, true);
//         if (is_array($data)) return $data;
//     }
//     return false;
// }


// /**
//  * Clean image/logo URLs: remove escape backslashes and trim spaces
//  * (Matches Gemini formatImageUrl behavior)
//  *
//  * @param string $url
//  * @return string
//  */
// function formatImageUrl($url) {
//     if (!is_string($url)) return $url;
//     // Remove JSON-escaped slashes and backslashes
//     $clean = stripslashes($url);
//     // Also remove any lingering backslashes
//     $clean = str_replace(['\\/', '\\'], ['/', ''], $clean);
//     return trim($clean);
// }


// // Process each batch
// foreach ($batches as $batchIndex => $batch) {
//     echo "Processing batch " . ($batchIndex + 1) . " of " . count($batches) . "\n";

//     $attempt = 0;
//     $success = false;

//     while ($attempt < 3 && !$success) {
//         $attempt++;

//         $prompt = "You are a world-class football prediction AI. 
//             Analyze each match below (USING PAST 5 TO 10 MATCHES (recent form, injuries, head-to-head, tactics, statistics, betting odds, expected goals)).
//             Return only JSON as follows (do NOT modify logos - i WANT A CLEAN LOGO URL WITHOUT A 'BACK SLASH '\'):

//             [
//             {
//             \"id\": (same as input),
//             \"league\": (same as input),
//             \"leagueLogo\": (same as input),
//             \"status\": (same as input),
//             \"date\": (same as input),
//             \"prediction\": (Home Win, Away Win, Draw, Over*, Under*, BTTS) - take your time on this and give me the best that will never loose it may be btts, under, over, I mean the best outcome,
//             \"stadium\": (same as input),
//             \"value bet\": (as expected),
//             \"confident\": (percentage),
//             \"pressure index\": (as expected),
//             \"risk level\": (Low, Medium, High),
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
//             " . json_encode($batch, JSON_PRETTY_PRINT);

//         $maxTokens = getMaxToken($batch, $prompt);

//         $request = [
//             "contents" => [
//                 [
//                     "role" => "user",
//                     "parts" => [["text" => $prompt]]
//                 ]
//             ],
//             "generationConfig" => [
//                 "temperature" => 0.1,
//                 "maxOutputTokens" => $maxTokens
//             ]
//         ];

//         $ch = curl_init($endpoint);
//         curl_setopt($ch, CURLOPT_HTTPHEADER, [
//             "Content-Type: application/json",
//             "x-goog-api-key: $apiKey"
//         ]);
//         curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
//         curl_setopt($ch, CURLOPT_POST, true);
//         curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($request));
//         curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);

//         $response = curl_exec($ch);
//         curl_close($ch);

//         $data = json_decode($response, true);

//         if (!isset($data["candidates"][0]["content"]["parts"][0]["text"])) {
//             logError("⚠️ API invalid response for batch #$batchIndex. Response: " . substr($response, 0, 500));
//             continue;
//         }

//         $rawText = $data["candidates"][0]["content"]["parts"][0]["text"];
//         $jsonArray = extractJsonArray($rawText);

//         if ($jsonArray) {
//             $allPredictions = array_merge($allPredictions, $jsonArray);
//             $success = true;
//         } else {
//             logError("⚠️ Failed to parse JSON on attempt #$attempt for batch #$batchIndex. Raw: " . substr($rawText, 0, 500));
//             sleep(1);
//         }
//     }

//     if (!$success) {
//         // Fallback if AI fails
//         foreach ($batch as $m) {
//             $allPredictions[] = [
//                 "id" => $m["id"] ?? null,
//                 "league" => $m["league"] ?? "",
//                 "leagueLogo" => $m["leagueLogo"] ?? "",
//                 "status" => "failed",
//                 "date" => $m["date"] ?? "",
//                 "prediction" => "",
//                 "home" => [
//                     "team" => $m["home"]["team"] ?? "",
//                     "logo" => $m["home"]["logo"] ?? "",
//                     "teamId" => $m["home"]["teamId"] ?? "",
//                     "player" => [
//                         "name" => $m["home"]["player"]["name"] ?? "",
//                         "image" => $m["home"]["player"]["image"] ?? ""
//                     ]
//                 ],
//                 "away" => [
//                     "team" => $m["away"]["team"] ?? "",
//                     "logo" => $m["away"]["logo"] ?? "",
//                     "teamId" => $m["away"]["teamId"] ?? "",
//                     "player" => [
//                         "name" => $m["away"]["player"]["name"] ?? "",
//                         "image" => $m["away"]["player"]["image"] ?? ""
//                     ]
//                 ],
//                 "score" => ["home" => "-", "away" => "-"],
//                 "videoId" => "",
//                 "xG" => ""
//             ];
//         }
//     }
// }

// // Save output
// file_put_contents($outputFile, json_encode(["Football" => $allPredictions], JSON_PRETTY_PRINT));

// echo "✅ Predictions saved to $outputFile\n";

// // ......... GEMINI AI 2.0 ENDS HERE



// // ......... GEMINI AI 2.5 START HERE 200 + batches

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
//             Analyze each match using RECENT FORM, injuries, head-to-head, tactics, odds, expected goals.
//             Return ONLY PURE JSON as STRICTLY STRUCTURED (no explanations):

//             [
//             {
//             \"id\": (same as input),
//             \"league\": (same as input),
//             \"leagueLogo\": (same as input),
            // \"status\": (real status from source),
//             \"date\": (same as input),
//             \"prediction\": (Home Win, Away Win, Draw, Over*, Under*, BTTS),
//             \"stadium\": (same as input),
//             \"valueBet\": (expected value),
//             \"confident\": (percentage),
//             \"pressureIndex\": (expected),
//             \"riskLevel\": (Low, Medium, High),
//             \"odd\": (real odd from bookmakers),
//             \"home\": {\"team\":..., \"logo\":..., \"teamId\":..., \"player\":{\"name\":...,\"image\":...}},
//             \"away\": {\"team\":..., \"logo\":..., \"teamId\":..., \"player\":{\"name\":...,\"image\":...}},
//             \"score\": {\"home\":...,\"away\":...},
//             \"videoId\": \"\",
//             \"videourl\": \"\",
//             \"eventID\": (same),
//             \"leagueID\": (same),
//             \"xG\": (expected)
//             }
//             ]

//             Matches:
//             " . json_encode($batch, JSON_PRETTY_PRINT);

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

// // .......... GREMINI 2.5 ENDS HERE



// .......... CLOUDFARE START HERE (ROBUST JSON PARSE)

// Increase execution time to 5 minutes
set_time_limit(300);

// Cloudflare credentials & model
$cfAccountId = 'a10d5a642a19e6dbe1684f7922217041';
$cfApiToken  = 'cg54v4og7CxWNjl0orOyaA3Kln4K2lSPV19FQO_b';
$model = "@cf/meta/llama-3.1-8b-instruct";

// Files
$inputFile = "weekmatch.json";
$outputFile = "matchesResponse.json";

// Max retries
$maxRetries = 3;

// ------------------------------
// UTILITIES
// ------------------------------
function getMaxToken(array $batch, string $prompt = "", int $maxLimit = 7680) {
    $promptLength = strlen($prompt);
    $promptTokens = intval($promptLength / 4);
    $matchTokens = count($batch) * 2000; // increased per match estimate
    return min($promptTokens + $matchTokens, $maxLimit);
}

function logError(string $message, string $file = "error.log") {
    file_put_contents($file, "[".date("Y-m-d H:i:s")."] $message\n", FILE_APPEND);
}

function formatImageUrl($url) {
    if (!is_string($url)) return $url;
    $clean = stripslashes($url);
    $clean = str_replace(['\\/', '\\'], ['/', ''], $clean);
    return trim($clean);
}

function extractJsonArray($text) {
    $text = preg_replace('/^```[a-z]*\s*/im', '', $text);
    $text = preg_replace('/```$/m', '', $text);

    // Attempt to find valid JSON array
    $start = strpos($text, "[");
    $end = strrpos($text, "]");
    if ($start !== false && $end !== false && $end > $start) {
        $json = substr($text, $start, $end - $start + 1);
        $data = json_decode($json, true);
        if (is_array($data)) return $data;
    }

    // Fallback: try full decode
    $data2 = json_decode($text, true);
    if (is_array($data2)) return $data2;

    return false;
}

function normalizePrediction(array $item) {
    $fields = [
        "id","league","leagueLogo","status","date","prediction","stadium","valueBet",
        "confident","pressureIndex","riskLevel","home","away","score","videoId",
        "videourl","eventID","leagueID","xG"
    ];
    foreach ($fields as $f) $item[$f] = $item[$f] ?? "";

    if (!empty($item["leagueLogo"])) $item["leagueLogo"] = formatImageUrl($item["leagueLogo"]);

    if (!is_array($item["home"])) $item["home"] = [];
    $item["home"]["team"] = $item["home"]["team"] ?? "";
    $item["home"]["logo"] = formatImageUrl($item["home"]["logo"] ?? "");
    $item["home"]["teamId"] = $item["home"]["teamId"] ?? "";
    $item["home"]["player"] = $item["home"]["player"] ?? ["name"=>"","image"=>""];
    $item["home"]["player"]["name"] = $item["home"]["player"]["name"] ?? "";
    $item["home"]["player"]["image"] = formatImageUrl($item["home"]["player"]["image"] ?? "");

    if (!is_array($item["away"])) $item["away"] = [];
    $item["away"]["team"] = $item["away"]["team"] ?? "";
    $item["away"]["logo"] = formatImageUrl($item["away"]["logo"] ?? "");
    $item["away"]["teamId"] = $item["away"]["teamId"] ?? "";
    $item["away"]["player"] = $item["away"]["player"] ?? ["name"=>"","image"=>""];
    $item["away"]["player"]["name"] = $item["away"]["player"]["name"] ?? "";
    $item["away"]["player"]["image"] = formatImageUrl($item["away"]["player"]["image"] ?? "");

    if (!is_array($item["score"])) $item["score"] = ["home"=>"-","away"=>"-"];
    $item["score"]["home"] = $item["score"]["home"] ?? "-";
    $item["score"]["away"] = $item["score"]["away"] ?? "-";

    $item["videoId"] = $item["videoId"] ?? "";
    $item["videourl"] = $item["videourl"] ?? "";
    $item["xG"] = $item["xG"] ?? "";

    return $item;
}

// ------------------------------
// LOAD MATCHES
// ------------------------------
if (!file_exists($inputFile)) die("❌ weekmatch.json not found\n");
$raw = json_decode(file_get_contents($inputFile), true);
if (!$raw || !isset($raw["Football"]) || !is_array($raw["Football"])) {
    die("❌ Invalid weekmatch.json format\n");
}
$matches = $raw["Football"];

// ------------------------------
// BATCH PROCESSING
// ------------------------------
$maxMatchesPerBatch = 2; // smaller batch to avoid truncation
$batches = array_chunk($matches, $maxMatchesPerBatch);
$allPredictions = [];

foreach ($batches as $batchIndex => $batch) {
    echo "Processing batch ".($batchIndex+1)." of ".count($batches)."\n";
    $attempt = 0;
    $success = false;

    while ($attempt < $maxRetries && !$success) {
        $attempt++;

        // Encode batch safely
        $batchClean = json_encode($batch, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

        // PROMPT
        $prompt = "You are a world-class football prediction AI. 
            Analyze each match using RECENT FORM, injuries, head-to-head, tactics, odds, expected goals.
            Return ONLY PURE JSON as STRICTLY STRUCTURED (no explanations):

            [
            {
            \"id\": (same as input),
            \"league\": (same as input),
            \"leagueLogo\": (same as input),
            \"status\": (real status from source),
            \"date\": (same as input),
            \"prediction\": (Home Win, Away Win, Draw, Over*, Under*, BTTS) - take your time on this and give me the best that will never loose it may be btts, under, over, I mean the best outcome,
            \"stadium\": (same as input),
            \"valueBet\": (as expected),
            \"confident\": (percentage),
            \"pressureIndex\": (as expected),
            \"riskLevel\": (Low, Medium, High),
            \"odd\": (real odd from bookmakers),
            \"home\": {\"team\": (same as input), \"logo\": (same as input), \"teamId\": (same as input), \"player\": {\"name\": (single player), \"image\": (full URL)}},
            \"away\": {\"team\": (same as input), \"logo\": (same as input), \"teamId\": (same as input), \"player\": {\"name\": (single player), \"image\": (full URL)}},
            \"score\": {\"home\": (same as input donot add score if not yet played), \"away\": (same as input donot add score if not yet played)},
            \"videoId\": (video id or empty),
            \"videourl\": (full youtube link),
            \"eventID\": (same as input),
            \"leagueID\": (same as input),
            \"xG\": (as expected)
            }
            ]

            Matches:
            $batchClean";

        $maxTokens = getMaxToken($batch, $prompt);

        $payload = [
            "messages" => [["role"=>"user","content"=>$prompt]],
            "temperature" => 0.0,
            "max_tokens" => $maxTokens
        ];

        $url = "https://api.cloudflare.com/client/v4/accounts/$cfAccountId/ai/run/$model";
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            "Content-Type: application/json",
            "Authorization: Bearer $cfApiToken"
        ]);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);

        $response = curl_exec($ch);
        $curlErr = curl_error($ch);
        curl_close($ch);

        if ($curlErr) {
            logError("cURL error batch #$batchIndex attempt #$attempt: ".$curlErr);
            sleep(1);
            continue;
        }

        $data = json_decode($response, true);
        $rawText = $data["result"]["response"] ?? (is_string($data["result"]) ? $data["result"] : "");

        echo "AI response length: ".strlen($rawText)."\n";

        $jsonArray = extractJsonArray($rawText);

        if ($jsonArray && is_array($jsonArray)) {
            foreach ($jsonArray as $item) {
                if (is_array($item)) $allPredictions[] = normalizePrediction($item);
            }
            $success = true;
        } else {
            logError("⚠️ Failed to parse JSON batch #$batchIndex attempt #$attempt. Snippet: ".substr($rawText,0,500));
            sleep(1);
        }
    }

    // Fallback
    if (!$success) {
        foreach ($batch as $m) {
            $allPredictions[] = [
                "id"=>$m["id"]??"",
                "league"=>$m["league"]??"",
                "leagueLogo"=>formatImageUrl($m["leagueLogo"]??""),
                "status"=>"failed",
                "date"=>$m["date"]??"",
                "prediction"=>"",
                "stadium"=>$m["stadium"]??"",
                "valueBet"=>"",
                "confident"=>"",
                "pressureIndex"=>"",
                "riskLevel"=>"",
                "home"=>[
                    "team"=>$m["home"]["team"]??"",
                    "logo"=>formatImageUrl($m["home"]["logo"]??""),
                    "teamId"=>$m["home"]["teamId"]??"",
                    "player"=>[
                        "name"=>$m["home"]["player"]["name"]??"",
                        "image"=>formatImageUrl($m["home"]["player"]["image"]??"")
                    ]
                ],
                "away"=>[
                    "team"=>$m["away"]["team"]??"",
                    "logo"=>formatImageUrl($m["away"]["logo"]??""),
                    "teamId"=>$m["away"]["teamId"]??"",
                    "player"=>[
                        "name"=>$m["away"]["player"]["name"]??"",
                        "image"=>formatImageUrl($m["away"]["player"]["image"]??"")
                    ]
                ],
                "score"=>["home"=>"-","away"=>"-"],
                "videoId"=>"",
                "videourl"=>"",
                "eventID"=>$m["eventID"]??($m["id"]??""),
                "leagueID"=>$m["leagueID"]??"",
                "xG"=>""
            ];
        }
    }
}

// ------------------------------
// SAVE RESULTS
// ------------------------------
file_put_contents($outputFile, json_encode(["Football"=>$allPredictions], JSON_PRETTY_PRINT));
echo "✅ Predictions saved to $outputFile\n";

// .......... CLOUDFARE ENDS HERE








// // --------------------------------------------------
// // GROQ AI – UPDATED + BATCH, PROMPTS, RETRIES, FALLBACK
// // --------------------------------------------------

// set_time_limit(300);

// $groqApiKey    = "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";
// $groqModel     = "llama-3.3-70b-versatile";
// $endpoint      = "https://api.groq.com/openai/v1/chat/completions";

// $inputFile     = "weekmatch.json";
// $outputFile    = "matchesResponse.json";
// $tempOutput    = "matchesResponse.tmp";
// $errorLogFile  = "error.log";

// $maxRetries    = 3;
// $batchSize     = 5;
// $cooldown      = 2;

// // --------------------------------------
// // UTILITIES
// // --------------------------------------
// function safeLog($msg, $file) {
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
//         "NS"=>"upcoming","1H"=>"live","HT"=>"live","2H"=>"live","ET"=>"live","BT"=>"live","PEN"=>"live",
//         "FT"=>"finished","AET"=>"finished","FT_PEN"=>"finished",
//         "PST"=>"postponed","SUSP"=>"suspended","INT"=>"suspended","ABD"=>"abandoned",
//         "CANC"=>"cancelled","AWD"=>"awarded","WO"=>"walkover"
//     ];
//     return $map[$status] ?? strtolower($status);
// }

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
//     $fields = ["id","league","leagueLogo","status","date","prediction","stadium","valueBet",
//         "confident","pressureIndex","riskLevel","home","away","score","videoId","videourl","eventID","leagueID","xG"];
//     foreach ($fields as $f) $item[$f] = $item[$f] ?? "";

//     if (!empty($item["leagueLogo"])) $item["leagueLogo"] = formatImageUrl($item["leagueLogo"]);

//     // Normalize home
//     $item["home"] = is_array($item["home"]) ? $item["home"] : [];
//     $item["home"]["team"] = $item["home"]["team"] ?? "";
//     $item["home"]["logo"] = formatImageUrl($item["home"]["logo"] ?? "");
//     $item["home"]["teamId"] = $item["home"]["teamId"] ?? "";
//     $item["home"]["player"] = $item["home"]["player"] ?? ["name"=>"", "image"=>""];
//     $item["home"]["player"]["name"] = $item["home"]["player"]["name"] ?? "";
//     $item["home"]["player"]["image"] = formatImageUrl($item["home"]["player"]["image"] ?? "");

//     // Normalize away
//     $item["away"] = is_array($item["away"]) ? $item["away"] : [];
//     $item["away"]["team"] = $item["away"]["team"] ?? "";
//     $item["away"]["logo"] = formatImageUrl($item["away"]["logo"] ?? "");
//     $item["away"]["teamId"] = $item["away"]["teamId"] ?? "";
//     $item["away"]["player"] = $item["away"]["player"] ?? ["name"=>"", "image"=>""];
//     $item["away"]["player"]["name"] = $item["away"]["player"]["name"] ?? "";
//     $item["away"]["player"]["image"] = formatImageUrl($item["away"]["player"]["image"] ?? "");

//     // Normalize score
//     if (!is_array($item["score"])) $item["score"] = ["home"=>"","away"=>""];
//     $item["score"]["home"] = $item["score"]["home"] ?? "";
//     $item["score"]["away"] = $item["score"]["away"] ?? "";

//     $item["videoId"] = $item["videoId"] ?? "";
//     $item["videourl"] = $item["videourl"] ?? "";
//     $item["xG"] = $item["xG"] ?? "";

//     return $item;
// }

// function filterThreeDayMatches($matches) {
//     $dates = [
//         date("Y-m-d"), 
//         date("Y-m-d", strtotime("+1 day")), 
//         date("Y-m-d", strtotime("+2 days")), 
//         date("Y-m-d", strtotime("+3 day"))
//     ];
//     $filtered = [];
//     foreach ($matches as $m) {
//         $dateOnly = substr($m["date"] ?? "",0,10);
//         if (in_array($dateOnly,$dates)) $filtered[] = $m;
//     }
//     return $filtered;
// }

// // --------------------------------------
// // LOAD MATCHES
// // --------------------------------------
// if (!file_exists($inputFile)) die("❌ weekmatch.json not found\n");
// $raw = json_decode(file_get_contents($inputFile), true);
// if (!$raw || !isset($raw["Football"]) || !is_array($raw["Football"])) die("❌ Invalid weekmatch.json\n");

// $matches = filterThreeDayMatches($raw["Football"]);
// if (count($matches)===0) die("❌ No matches found for Today/Next 2 days\n");

// echo "✅ Loaded ".count($matches)." matches for Today+3 Days\n";

// // --------------------------------------
// // BATCH & PROCESS
// // --------------------------------------
// $batches = array_chunk($matches, $batchSize);
// $allPredictions = [];

// foreach ($batches as $bIndex => $batch) {
//     echo "🔹 Processing batch ".($bIndex+1)." of ".count($batches)."\n";
//     $attempt = 0;
//     $success = false;

//     while ($attempt < $maxRetries && !$success) {
//         $attempt++;

//         // ------------------------------
//         // PROMPT (exactly aligned with Gemini prompt structure and fields)
//         // ------------------------------
//         $prompt = "You are a world-class football prediction AI. 
//             Analyze each match below (USING PAST 5 TO 10 MATCHES (recent form, injuries, head-to-head, tactics, statistics, betting odds, expected goals)).
//             Return only JSON as follows (do NOT modify logos - i WANT A CLEAN LOGO URL WITHOUT A 'BACK SLASH '\\'):

//             [
//             {
//             \"id\": (same as input),
//             \"league\": (same as input),
//             \"leagueLogo\": (same as input),
//             \"status\": (same as input),
//             \"date\": (same as input),
//             \"prediction\": (Home Win, Away Win, Draw, Over*, Under*, BTTS) - take your time on this, THINK DEEP and give me the best that will never FAIL, it may be btts, under, over, I mean the MOST outcome,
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
//             " . json_encode($batch, JSON_PRETTY_PRINT);

//         $payload = [
//             "model"=>$groqModel,
//             "temperature"=>0.0,
//             "max_tokens"=>3000,
//             "messages"=>[["role"=>"system","content"=>"Return only JSON"],["role"=>"user","content"=>$prompt]]
//         ];

//         $ch = curl_init($endpoint);
//         curl_setopt($ch,CURLOPT_HTTPHEADER,["Content-Type: application/json","Authorization: Bearer $groqApiKey"]);
//         curl_setopt($ch,CURLOPT_RETURNTRANSFER,true);
//         curl_setopt($ch,CURLOPT_POSTFIELDS,json_encode($payload));
//         $response = curl_exec($ch);
//         $err = curl_error($ch);
//         curl_close($ch);

//         if ($err) { safeLog("cURL error batch #$bIndex attempt #$attempt: $err",$errorLogFile); sleep(1); continue; }

//         $res = json_decode($response,true);
//         $rawText = $res["choices"][0]["message"]["content"] ?? "";

//         $jsonArr = extractJsonArray($rawText);
//         if ($jsonArr && is_array($jsonArr)) {
//             foreach ($jsonArr as $item) if (is_array($item)) $allPredictions[] = normalizePrediction($item);
//             $success = true;
//         } else {
//             safeLog("Failed to parse JSON batch #$bIndex attempt #$attempt snippet: ".substr($rawText,0,200),$errorLogFile);
//             sleep(1);
//         }
//     }

//     // fallback if all retries fail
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
//                 "home"=>["team"=>$m["home"]["team"]??"","logo"=>formatImageUrl($m["home"]["logo"]??""),"teamId"=>$m["home"]["teamId"]??"","player"=>["name"=>$m["home"]["player"]["name"]??"","image"=>formatImageUrl($m["home"]["player"]["image"]??"")]],
//                 "away"=>["team"=>$m["away"]["team"]??"","logo"=>formatImageUrl($m["away"]["logo"]??""),"teamId"=>$m["away"]["teamId"]??"","player"=>["name"=>$m["away"]["player"]["name"]??"","image"=>formatImageUrl($m["away"]["player"]["image"]??"")]],
//                 "score"=>["home"=>"","away"=>""],
//                 "videoId"=>"",
//                 "videourl"=>"",
//                 "eventID"=>$m["eventID"]??($m["id"]??""),
//                 "leagueID"=>$m["leagueID"]??"",
//                 "xG"=>""
//             ];
//             $allPredictions[] = $fallback;
//         }
//     }

//     sleep($cooldown);
// }

// // --------------------------------------
// // SAVE OUTPUT
// // --------------------------------------
// file_put_contents($tempOutput,json_encode(["Football"=>$allPredictions],JSON_PRETTY_PRINT));
// rename($tempOutput,$outputFile);
// echo "🎉 DONE! Saved to $outputFile\n";




