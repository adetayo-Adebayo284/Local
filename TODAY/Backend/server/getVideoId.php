<?php
// server/updateAllMatchVideoIds.php

// ------------------ CONFIG ------------------
$API_KEY = "AIzaSyBvrnLy9wqwUPrqELdK5IZRGIKzCdg8RO4";
$CHANNEL_ID = "UCdVhBX0byy2NxGV7bBScHKw"; // your YouTube channel ID
$FILE_PATH = __DIR__ . "/matches.json";

// ------------------ BASIC FETCH FUNCTION ------------------
function fetch($url) {
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false); // for localhost (XAMPP)
    $response = curl_exec($ch);
    if (curl_errno($ch)) {
        echo "cURL Error: " . curl_error($ch) . "\n";
    }
    curl_close($ch);
    return $response;
}

// ------------------ LOAD JSON ------------------
function loadMatches($filePath) {
    if (!file_exists($filePath)) {
        throw new Exception("File not found: $filePath");
    }
    $raw = file_get_contents($filePath);
    return json_decode($raw, true);
}

// ------------------ SAVE JSON ------------------
function saveMatches($filePath, $matches) {
    $json = json_encode($matches, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
    file_put_contents($filePath, $json);
}

// ------------------ FETCH UPLOADS PLAYLIST ------------------
function getUploadsPlaylistId($channelId, $apiKey) {
    $url = "https://www.googleapis.com/youtube/v3/channels?part=contentDetails&id={$channelId}&key={$apiKey}";
    $response = fetch($url);
    $data = json_decode($response, true);

    if (empty($data['items'][0]['contentDetails']['relatedPlaylists']['uploads'])) {
        throw new Exception("Unable to find uploads playlist for channel.");
    }

    return $data['items'][0]['contentDetails']['relatedPlaylists']['uploads'];
}

// ------------------ FETCH LATEST VIDEOS FROM UPLOADS ------------------
function getLatestVideos($uploadsPlaylistId, $apiKey, $maxResults = 5) {
    $url = "https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId={$uploadsPlaylistId}&maxResults={$maxResults}&key={$apiKey}";
    $response = fetch($url);
    $data = json_decode($response, true);

    if (!empty($data['error'])) {
        throw new Exception("YouTube API error: " . $data['error']['message']);
    }

    $videos = [];
    if (!empty($data['items'])) {
        foreach ($data['items'] as $item) {
            $videoId = $item['snippet']['resourceId']['videoId'] ?? null;
            $title = $item['snippet']['title'] ?? "Untitled";
            if ($videoId) {
                $videos[] = [
                    'title' => $title,
                    'videoId' => $videoId
                ];
            }
        }
    }

    return $videos;
}

// ------------------ UPDATE MATCHES WITH VIDEO IDs ------------------
function updateAllMatchVideoIds() {
    global $API_KEY, $CHANNEL_ID, $FILE_PATH;

    echo "🔍 Fetching uploads playlist...\n";
    $uploadsPlaylistId = getUploadsPlaylistId($CHANNEL_ID, $API_KEY);
    echo "✅ Uploads Playlist ID: {$uploadsPlaylistId}\n";

    echo "📺 Fetching latest videos...\n";
    $videos = getLatestVideos($uploadsPlaylistId, $API_KEY, 5);

    if (empty($videos)) {
        throw new Exception("No videos found in uploads playlist.");
    }

    $matches = loadMatches($FILE_PATH);
    if (!isset($matches['Football']) || !is_array($matches['Football'])) {
        throw new Exception("No Football matches found in JSON.");
    }

    $updated = false;
    $videoIndex = 0;

    foreach ($matches['Football'] as &$match) {
        if (empty($match['videoId'])) {
            if (isset($videos[$videoIndex])) {
                $match['videoId'] = $videos[$videoIndex]['videoId'];
                echo "✅ Added videoId ({$videos[$videoIndex]['videoId']}) to match ID {$match['id']} ({$videos[$videoIndex]['title']})\n";
                $videoIndex++;
                $updated = true;
            } else {
                echo "⚠️ Not enough new videos available for match ID {$match['id']}\n";
            }
        } else {
            echo "⏩ Skipped match ID {$match['id']} (already has videoId)\n";
        }
    }

    if ($updated) {
        saveMatches($FILE_PATH, $matches);
        echo "🎉 matches.json updated successfully!\n";
    } else {
        echo "Nothing to update, all matches already have videoId.\n";
    }
}

// ------------------ RUN SCRIPT ------------------
try {
    updateAllMatchVideoIds();
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
?>
