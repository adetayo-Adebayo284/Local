<?php

set_time_limit(0);
ignore_user_abort(true);

$php   = 'C:\\xampp\\php\\php.exe';
$base  = __DIR__ . '\\';
$state = __DIR__ . '\\cron_state\\';
$log   = __DIR__ . '\\cron_master.log';

$MAX_RUNS_PER_DAY = 500;
$DELAY = 2;

// 🔐 MAX LOG LINES (IMPORTANT)
$MAX_LOG_LINES = 300;

// ------------------------
// Logging function (SAFE)
// ------------------------
function logMsg(string $msg): void {
    global $log, $MAX_LOG_LINES;

    $line = "[" . date('Y-m-d H:i:s') . "] $msg\n";

    // Append new log line
    file_put_contents($log, $line, FILE_APPEND | LOCK_EX);

    // Trim log if too long
    $lines = file($log, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);

    if (count($lines) > $MAX_LOG_LINES) {
        // Keep only the last N lines
        $lines = array_slice($lines, -$MAX_LOG_LINES);
        file_put_contents($log, implode("\n", $lines) . "\n", LOCK_EX);
    }
}

// ------------------------
// Load/Save script state
// ------------------------
function loadState(string $key): array {
    global $state;
    $file = $state . $key . '.json';

    if (!file_exists($file)) {
        return [
            'last_success' => 0,
            'date' => date('Y-m-d'),
            'runs_today' => 0
        ];
    }

    $data = json_decode(file_get_contents($file), true) ?: [];
    return array_merge([
        'last_success' => 0,
        'date' => date('Y-m-d'),
        'runs_today' => 0
    ], $data);
}

function saveState(string $key, array $data): void {
    global $state;
    file_put_contents(
        $state . $key . '.json',
        json_encode($data, JSON_UNESCAPED_SLASHES),
        LOCK_EX
    );
}

// ------------------------
// Should this script run?
// ------------------------
function shouldRun(string $key, int $interval, int $dailyLimit = 0): bool {
    $state = loadState($key);
    $today = date('Y-m-d');

    if ($state['date'] !== $today) {
        $state['date'] = $today;
        $state['runs_today'] = 0;
        saveState($key, $state);
        logMsg("🔄 NEW DAY: Counter reset for $key");
    }

    if ($dailyLimit > 0 && $state['runs_today'] >= $dailyLimit) {
        return false;
    }

    return (time() - $state['last_success']) >= $interval;
}

// ------------------------
// Mark script success
// ------------------------
function markSuccess(string $key): void {
    $state = loadState($key);
    $state['last_success'] = time();
    $state['runs_today']++;
    saveState($key, $state);
}

// ------------------------
// Run a PHP script safely
// ------------------------
function runScript(string $key, string $file, int $interval = 0, int $dailyLimit = 0): void {
    global $php, $base;

    if (!shouldRun($key, $interval, $dailyLimit)) return;

    logMsg("▶ Running: $file");

    $cmd = "\"$php\" \"{$base}{$file}\" 2>&1";
    exec($cmd, $output, $code);

    if (!empty($output)) {
        foreach ($output as $line) {
            logMsg("   $line");
        }
    }

    if ($code === 0) {
        markSuccess($key);
        logMsg("✅ SUCCESS: $file");
    } else {
        logMsg("❌ FAILED: $file (exit $code)");
    }
}

// ------------------------
// Self-running loop
// ------------------------
logMsg("======================================");
logMsg("🚀 AI CRON LOOP STARTED");
logMsg("======================================");

while (true) {
    runScript('last5', 'last5.php', 120, $MAX_RUNS_PER_DAY);
    runScript('last5_football', 'last5_football.php', 120, $MAX_RUNS_PER_DAY);
    runScript('weekmatch', 'weekmatch.php', 60);
    runScript('weekmatch_football', 'weekmatch_football.php', 60);

    logMsg("⏳ WAITING ({$DELAY}s)");
    sleep($DELAY);
}


// // ==================================================
// AI CRON MASTER SCRIPT ORIGINAL VERSION SENT TO ROYAL PREST.
// // ==================================================

// set_time_limit(0);
// ignore_user_abort(true);

// $php   = 'C:\\xampp\\php\\php.exe';
// $base  = __DIR__ . '\\';
// $state = __DIR__ . '\\cron_state\\';
// $log   = __DIR__ . '\\cron_master.log';

// $MAX_RUNS_PER_DAY = 500;
// $DELAY = 2;

// // 🔥 CLEAR LOG AFTER THIS MANY PROCESSES
// $PROCESS_CLEAR_LIMIT = 100;
// $processCounter = 0;

// // ------------------------
// // Logging function (PURE)
// // ------------------------
// function logMsg(string $msg): void {
//     global $log;
//     file_put_contents(
//         $log,
//         "[" . date('Y-m-d H:i:s') . "] $msg\n",
//         // FILE_APPEND | LOCK_EX
//     );
// }

// // ------------------------
// // Load/Save script state
// // ------------------------
// function loadState(string $key): array {
//     global $state;
//     $file = $state . $key . '.json';
//     if (!file_exists($file)) {
//         return [
//             'last_success' => 0,
//             'date' => date('Y-m-d'),
//             'runs_today' => 0
//         ];
//     }
//     $data = json_decode(file_get_contents($file), true) ?: [];
//     return array_merge([
//         'last_success' => 0,
//         'date' => date('Y-m-d'),
//         'runs_today' => 0
//     ], $data);
// }

// function saveState(string $key, array $data): void {
//     global $state;
//     file_put_contents(
//         $state . $key . '.json',
//         json_encode($data, JSON_UNESCAPED_SLASHES),
//         LOCK_EX
//     );
// }

// // ------------------------
// // Should this script run?
// // ------------------------
// function shouldRun(string $key, int $interval, int $dailyLimit = 0): bool {
//     $state = loadState($key);
//     $today = date('Y-m-d');

//     if ($state['date'] !== $today) {
//         $state['date'] = $today;
//         $state['runs_today'] = 0;
//         saveState($key, $state);
//         logMsg("🔄 NEW DAY: Counter reset for $key");
//     }

//     if ($dailyLimit > 0 && $state['runs_today'] >= $dailyLimit) {
//         return false;
//     }

//     return time() - $state['last_success'] >= $interval;
// }

// // ------------------------
// // Mark script success
// // ------------------------
// function markSuccess(string $key): void {
//     $state = loadState($key);
//     $state['last_success'] = time();
//     $state['runs_today']++;
//     saveState($key, $state);
// }

// // ------------------------
// // Run a PHP script safely
// // ------------------------
// function runScript(string $key, string $file, int $interval = 0, int $dailyLimit = 0): void {
//     global $php, $base, $PROCESS_CLEAR_LIMIT, $GLOBALS;

//     if (!shouldRun($key, $interval, $dailyLimit)) return;

//     logMsg("▶ Running: $file");

//     $cmd = "\"$php\" \"{$base}{$file}\" 2>&1";
//     exec($cmd, $output, $code);

//     foreach ($output as $line) {
//         logMsg("   $line");
//     }

//     if ($code === 0) {
//         markSuccess($key);
//         logMsg("✅ SUCCESS: $file");
//     } else {
//         logMsg("❌ FAILED: $file");
//     }

//     // 🔢 Count this process
//     $GLOBALS['processCounter']++;

//     // 🔥 CLEAR LOG AFTER N PROCESSES
//     if ($GLOBALS['processCounter'] >= $PROCESS_CLEAR_LIMIT) {
//         // Empty log completely
//         file_put_contents($GLOBALS['log'], "", LOCK_EX);
//         $GLOBALS['processCounter'] = 0;
//         // Log after clearing
//         file_put_contents($GLOBALS['log'], "[" . date('Y-m-d H:i:s') . "] 🧹 LOG CLEARED — NEW BATCH STARTED\n", LOCK_EX);
//     }
// }

// // ------------------------
// // Self-running loop
// // ------------------------
// logMsg("======================================");
// logMsg("🚀 AI CRON LOOP STARTED");
// logMsg("======================================");

// while (true) {
//     runScript('last5', 'last5.php', 120, $MAX_RUNS_PER_DAY);
//     runScript('last5_football', 'last5_football.php', 120, $MAX_RUNS_PER_DAY);
//     runScript('weekmatch', 'weekmatch.php', 60);
//     runScript('weekmatch_football', 'weekmatch_football.php', 60);

//     logMsg("⏳ WAITING FOR NEXT CYCLE ({$DELAY} sec)");
//     sleep($DELAY);
// }





// set_time_limit(0);
// ignore_user_abort(true);

// $php   = 'C:\\xampp\\php\\php.exe';
// $base  = __DIR__ . '\\';
// $state = __DIR__ . '\\cron_state\\';
// $log   = __DIR__ . '\\cron_master.log';

// $MAX_RUNS_PER_DAY = 150; // Max runs per script per day
// $DELAY = 2; // seconds between cycles

// // ------------------------
// // Logging function
// // ------------------------
// function logMsg(string $msg): void {
//     global $log;
//     file_put_contents($log, "[" . date('Y-m-d H:i:s') . "] $msg\n", FILE_APPEND | LOCK_EX);
// }

// // ------------------------
// // Load/Save script state
// // ------------------------
// function loadState(string $key): array {
//     global $state;
//     $file = $state . $key . '.json';
//     if (!file_exists($file)) {
//         return [
//             'last_success' => 0,
//             'date' => date('Y-m-d'),
//             'runs_today' => 0
//         ];
//     }
//     $data = json_decode(file_get_contents($file), true) ?: [];
//     return array_merge([
//         'last_success' => 0,
//         'date' => date('Y-m-d'),
//         'runs_today' => 0
//     ], $data);
// }

// function saveState(string $key, array $data): void {
//     global $state;
//     file_put_contents($state . $key . '.json', json_encode($data, JSON_UNESCAPED_SLASHES), LOCK_EX);
// }

// // ------------------------
// // Should this script run?
// // ------------------------
// function shouldRun(string $key, int $interval, int $dailyLimit = 0): bool {
//     $state = loadState($key);
//     $today = date('Y-m-d');

//     // Reset daily counter if day changed
//     if ($state['date'] !== $today) {
//         $state['date'] = $today;
//         $state['runs_today'] = 0;
//         saveState($key, $state);
//         logMsg("🔄 NEW DAY: Counter reset for $key");
//     }

//     if ($dailyLimit > 0 && $state['runs_today'] >= $dailyLimit) {
//         return false;
//     }

//     return time() - $state['last_success'] >= $interval;
// }

// // ------------------------
// // Mark script success
// // ------------------------
// function markSuccess(string $key): void {
//     $state = loadState($key);
//     $state['last_success'] = time();
//     $state['runs_today']++;
//     saveState($key, $state);
// }

// // ------------------------
// // Run a PHP script safely
// // ------------------------
// function runScript(string $key, string $file, int $interval = 0, int $dailyLimit = 0): void {
//     global $php, $base;

//     if (!shouldRun($key, $interval, $dailyLimit)) return;

//     logMsg("▶ Running: $file");

//     $cmd = "\"$php\" \"{$base}{$file}\" 2>&1";
//     exec($cmd, $output, $code);

//     foreach ($output as $line) {
//         logMsg("   $line");
//     }

//     if ($code === 0) {
//         markSuccess($key);
//         logMsg("✅ SUCCESS: $file");
//     } else {
//         logMsg("❌ FAILED: $file");
//     }
// }

// // ------------------------
// // Self-running loop
// // ------------------------
// logMsg("======================================");
// logMsg("🚀 AI CRON LOOP STARTED");
// logMsg("======================================");

// while (true) {

//     // Execute scripts
//     runScript('last5', 'last5.php', 120, $MAX_RUNS_PER_DAY);              // Basketball
//     runScript('last5_football', 'last5_football.php', 120, $MAX_RUNS_PER_DAY); // Football
//     runScript('weekmatch', 'weekmatch.php', 60);                          // Weekly match sync
//     runScript('weekmatch_football', 'weekmatch_football.php', 60);

//     logMsg("⏳ WAITING FOR NEXT CYCLE ({$DELAY} sec)");
//     sleep($DELAY);
// }


