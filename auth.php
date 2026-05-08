<?php
include "db.php";

header("Content-Type: application/json");

$headers = getallheaders();
$token = $headers['Authorization'] ?? $headers['authorization'] ?? null;

if (!$token) {
    echo json_encode(["status" => "unauthorized"]);
    exit;
}

$result = mysqli_query($conn, "SELECT * FROM users WHERE token='$token'");
$user = mysqli_fetch_assoc($result);

if (!$user) {
    echo json_encode(["status" => "unauthorized"]);
    exit;
}
?>