<?php
// header("Access-Control-Allow-Origin: *");
// header("Content-Type: application/json");

// $data = file_get_contents("matches.json"); // or generate dynamically
// echo $data;




header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

$file = "matches.json";

/**
 * ----------------------------------------
 * REMOVE DUPLICATE IDS FROM JSONL FILE
 * ----------------------------------------
 */
function dedupeJsonLinesById(string $file): void
{
    if (!file_exists($file)) {
        return;
    }

    $lines = file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);

    $seen = [];
    $cleanLines = [];

    foreach ($lines as $line) {
        $decoded = json_decode(trim($line), true);
        if (!is_array($decoded)) {
            continue;
        }

        foreach ($decoded as $sport => $matches) {
            if (!is_array($matches)) {
                continue;
            }

            foreach ($matches as $match) {
                $id = $match['eventID'] ?? $match['id'] ?? null;
                if (!$id) {
                    continue;
                }

                $key = $sport . '_' . $id;

                if (isset($seen[$key])) {
                    continue; // duplicate → skip
                }

                $seen[$key] = true;

                // keep SAME JSONL format
                $cleanLines[] = json_encode(
                    [$sport => [$match]],
                    JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE
                );
            }
        }
    }

    // Rewrite file in SAME format (JSONL)
    file_put_contents(
        $file,
        implode(PHP_EOL, $cleanLines) . PHP_EOL,
        LOCK_EX
    );
}

/* 🔥 RUN DEDUPLICATION FIRST */
dedupeJsonLinesById($file);

/* --------------------------------------------------
   EXISTING CODE CONTINUES (UNCHANGED LOGIC)
-------------------------------------------------- */

if (!file_exists($file)) {
    echo json_encode(["error" => "matches.json not found"]);
    exit;
}

$raw = trim(file_get_contents($file));

// 🔧 Remove all "matches.json" occurrences
$raw = str_replace('"matches.json"', '', $raw);

// ------------------------
// STEP 1: Try normal JSON first
// ------------------------
$data = json_decode($raw, true);

if (json_last_error() === JSON_ERROR_NONE) {
    echo json_encode(
        $data,
        JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT
    );
    exit;
}

// ------------------------
// STEP 2: Fix multiple JSON objects in one file
// ------------------------
$lines = preg_split('/}\s*{/', $raw);
$merged = [];

foreach ($lines as $index => $chunk) {
    if ($index === 0) {
        $chunk .= '}';
    } elseif ($index === count($lines) - 1) {
        $chunk = '{' . $chunk;
    } else {
        $chunk = '{' . $chunk . '}';
    }

    $decoded = json_decode($chunk, true);

    if (json_last_error() !== JSON_ERROR_NONE) {
        echo json_encode([
            "error" => "Invalid JSON chunk detected",
            "message" => json_last_error_msg()
        ]);
        exit;
    }

    foreach ($decoded as $sport => $matches) {
        if (!isset($merged[$sport])) {
            $merged[$sport] = [];
        }
        $merged[$sport] = array_merge($merged[$sport], $matches);
    }
}

// ------------------------
// STEP 3: Sort each sport array
// ------------------------
foreach ($merged as $sport => &$matches) {
    usort($matches, function ($a, $b) {
        return strtotime($a['date'] ?? '1970-01-01')
            <=> strtotime($b['date'] ?? '1970-01-01');
    });
}
unset($matches);

// ✅ FINAL RESPONSE
echo json_encode(
    $merged,
    JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT
);
