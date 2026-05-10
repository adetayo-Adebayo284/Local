<?php

// --------------------------------------------------
// SINGLE CHAT ENDPOINT
// GEMINI 2.5 FLASH → FALLBACK TO CLOUDFLARE LLAMA
// --------------------------------------------------

set_time_limit(300);
error_reporting(E_ALL);
ini_set('display_errors', 0);

// --------------------------------------------------
// HEADERS
// --------------------------------------------------

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");

// --------------------------------------------------
// CONFIG
// --------------------------------------------------

// GEMINI
$geminiApiKey   = "AIzaSyA_BVxLJJzeFl7wAdcit0hEaIIKImAo6dw";
$geminiEndpoint = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

// CLOUDFLARE
$cfAccountId = "a10d5a642a19e6dbe1684f7922217041";
$cfApiToken  = "cg54v4og7CxWNjl0orOyaA3Kln4K2lSPV19FQO_b";
$cfModel     = "@cf/meta/llama-3.1-8b-instruct";

$logFile = __DIR__ . "/error.log";

// --------------------------------------------------
// LOGGER
// --------------------------------------------------

function logError($msg) {
    global $logFile;
    file_put_contents(
        $logFile,
        "[" . date("Y-m-d H:i:s") . "] " . $msg . PHP_EOL,
        FILE_APPEND
    );
}

// --------------------------------------------------
// READ INPUT
// --------------------------------------------------

$rawInput = file_get_contents("php://input");
$input = json_decode($rawInput, true);

if (json_last_error() !== JSON_ERROR_NONE) {
    logError("INVALID JSON INPUT: " . $rawInput);
    echo json_encode(["reply" => "❌ Invalid request."]);
    exit;
}

$message = trim($input["message"] ?? "");

if ($message === "") {
    echo json_encode(["reply" => "❌ Empty message."]);
    exit;
}

// --------------------------------------------------
// 🔥 UNIVERSAL SPORTS PROMPT
// --------------------------------------------------

$prompt = <<<PROMPT
You are a professional sports analysis and betting assistant.

You can handle:
- Football, basketball, tennis, and other major sports
- League-specific questions
- Match predictions
- Betting advice
- Explanation of rejected matches
- True / false validation logic
- Risk, pressure index, value bet, confidence, and variance discussion
- General sports questions

Rules:
- Answer ONLY what the user asks
- Be clear, professional, and factual
- If a prediction is unsafe, explain why it is rejected
- Do NOT force predictions
- If data is insufficient, clearly say so
- Never mention being an AI or model
- No emojis, no hype, no guarantees

User message:
{$message}
PROMPT;

// ==================================================
// 1️⃣ TRY GEMINI FIRST
// ==================================================

$geminiPayload = [
    "contents" => [[
        "role" => "user",
        "parts" => [["text" => $prompt]]
    ]],
    "generationConfig" => [
        "temperature" => 0.3,
        "maxOutputTokens" => 4000
    ]
];

$ch = curl_init($geminiEndpoint . "?key=" . $geminiApiKey);
curl_setopt_array($ch, [
    CURLOPT_POST           => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER     => ["Content-Type: application/json"],
    CURLOPT_POSTFIELDS     => json_encode($geminiPayload),
    CURLOPT_TIMEOUT        => 25,
    CURLOPT_SSL_VERIFYPEER => false
]);

$geminiResponse = curl_exec($ch);
$geminiError    = curl_error($ch);
$geminiHttpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if (!$geminiError && $geminiHttpCode === 200) {

    $data = json_decode($geminiResponse, true);

    if (
        json_last_error() === JSON_ERROR_NONE &&
        empty($data["error"]) &&
        !empty($data["candidates"][0]["content"]["parts"][0]["text"])
    ) {
        echo json_encode([
            "provider" => "gemini",
            "reply" => trim($data["candidates"][0]["content"]["parts"][0]["text"])
        ]);
        exit;
    }

    logError("GEMINI INVALID RESPONSE: " . $geminiResponse);
} else {
    logError("GEMINI FAILED: {$geminiError} | HTTP {$geminiHttpCode}");
}

// ==================================================
// 2️⃣ FALLBACK → CLOUDFLARE
// ==================================================

$cfPayload = [
    "messages" => [
        ["role" => "user", "content" => $prompt]
    ],
    "temperature" => 0.2,
    "max_tokens" => 1024
];

$cfUrl = "https://api.cloudflare.com/client/v4/accounts/{$cfAccountId}/ai/run/{$cfModel}";

$ch = curl_init($cfUrl);
curl_setopt_array($ch, [
    CURLOPT_POST           => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER     => [
        "Content-Type: application/json",
        "Authorization: Bearer {$cfApiToken}"
    ],
    CURLOPT_POSTFIELDS     => json_encode($cfPayload),
    CURLOPT_TIMEOUT        => 40,
    CURLOPT_SSL_VERIFYPEER => false
]);

$cfResponse = curl_exec($ch);
$cfError    = curl_error($ch);
curl_close($ch);

if ($cfError) {
    logError("CLOUDFLARE CURL ERROR: " . $cfError);
    echo json_encode(["reply" => "⚠️ Prediction service unavailable."]);
    exit;
}

$data = json_decode($cfResponse, true);
$reply = $data["result"]["response"] ?? null;

if (!$reply) {
    logError("CLOUDFLARE INVALID RESPONSE: " . $cfResponse);
    echo json_encode(["reply" => "⚠️ Prediction service unavailable."]);
    exit;
}

// --------------------------------------------------
// FINAL OUTPUT (FALLBACK SUCCESS)
// --------------------------------------------------

echo json_encode([
    "provider" => "cloudflare",
    "reply" => trim($reply)
]);
