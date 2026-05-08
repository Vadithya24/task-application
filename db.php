<?php
$conn = mysqli_connect("localhost", "root", "", "task_app", 3307);

if (!$conn) {
    die(json_encode(["status" => "error", "message" => "DB connection failed"]));
}

$tokenColumnCheck = mysqli_query($conn, "SHOW COLUMNS FROM users LIKE 'token'");

if ($tokenColumnCheck && mysqli_num_rows($tokenColumnCheck) === 0) {
    mysqli_query($conn, "ALTER TABLE users ADD COLUMN token VARCHAR(255) DEFAULT NULL");
}
?>