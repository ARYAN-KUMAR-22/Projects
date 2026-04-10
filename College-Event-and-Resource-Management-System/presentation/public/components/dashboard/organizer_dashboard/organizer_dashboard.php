<?php
session_start();
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

// Security Gatekeeper
if (!isset($_SESSION['user_id']) || $_SESSION['user_role'] !== 'organizer') {
    header("Location: ../../login.html");
    exit();
}

require_once '../../../../../data/db_connection.php';

$view = isset($_GET['view']) ? $_GET['view'] : 'home';
?>
<!DOCTYPE html>
<html lang="en">

<head>
    <link rel="stylesheet" href="index.css">
    <title>Organizer Dashboard | UniEvent</title>
    <link rel="stylesheet" href="organizer_dashboard.css">
    <link rel="stylesheet" href="../dashboard.css">
    <script src="https://ajax.googleapis.com/ajax/libs/jquery/2.1.1/jquery.min.js"></script>
    <style>
        .content-area {
            padding: 20px;
            background-color: #f9f9f9;
            min-height: 80vh;
            border-radius: 8px;
            margin-top: 20px;
        }

        form label {
            display: block;
            margin-top: 10px;
            font-weight: bold;
        }

        form input,
        form select,
        form textarea {
            width: 100%;
            padding: 8px;
            margin-top: 5px;
            border: 1px solid #ccc;
            border-radius: 4px;
        }

        form button {
            margin-top: 15px;
            padding: 10px 15px;
            background-color: #007BFF;
            color: white;
            border: none;
            border-radius: 4px;
            cursor: pointer;
        }

        form button:hover {
            background-color: #0056b3;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
        }

        table,
        th,
        td {
            border: 1px solid #ddd;
        }

        th,
        td {
            padding: 10px;
            text-align: left;
        }

        th {
            background-color: #f2f2f2;
        }
    </style>
</head>

<body>
    <div class="dashboard">
        <?php include 'includes/sidebar.php'; ?>

        <div class="display">
            <?php include 'includes/topbar.php'; ?>

            <div class="content-area">
                <?php
                // Route to the appropriate view
                $allowed_views = ['home', 'create_event', 'manage_events', 'participants', 'edit_event', 'book_resource', 'my_bookings', 'venues'];
                if (in_array($view, $allowed_views)) {
                    include "includes/{$view}.php";
                } else {
                    echo "<h2>404 Not Found</h2><p>The requested view does not exist.</p>";
                }
                ?>
            </div>
        </div>
    </div>
</body>

</html>