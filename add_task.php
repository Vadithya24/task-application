<?php
include "auth.php";

header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
	echo json_encode(["status" => "error", "message" => "POST only"]);
	exit;
}

$data = json_decode(file_get_contents("php://input"), true);

if (!is_array($data) || !isset($data['task'])) {
	echo json_encode(["status" => "error", "message" => "Invalid request body"]);
	exit;
}

$task = $data['task'];

mysqli_query($conn, "INSERT INTO tasks (user_id, task) VALUES (".$user['id'].", '$task')");

echo json_encode(["status" => "task added"]);
?>