<?php
// header("Content-Type: application/json");
// header("Access-Control-Allow-Origin: *");

// $uploadDir = __DIR__ . "/uploads/";

// if (!is_dir($uploadDir)) {
//     mkdir($uploadDir, 0777, true);
// }

// if (!isset($_FILES['file'])) {
//     echo json_encode(["error" => "No file uploaded"]);
//     exit;
// }

// $file = $_FILES['file'];
// $ext = pathinfo($file['name'], PATHINFO_EXTENSION);
// $filename = uniqid("upload_", true) . "." . $ext;
// $targetPath = $uploadDir . $filename;

// if (move_uploaded_file($file["tmp_name"], $targetPath)) {
//     $publicUrl = "http://" . $_SERVER['HTTP_HOST'] . "/backend/server/uploads/" . $filename;
//     echo json_encode(["url" => $publicUrl]);
// } else {
//     echo json_encode(["error" => "Failed to upload file"]);
// }







