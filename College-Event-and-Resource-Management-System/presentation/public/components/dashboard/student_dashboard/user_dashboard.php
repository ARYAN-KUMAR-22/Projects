<?php
session_start();
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

// Security Gatekeeper
if (!isset($_SESSION['user_id']) || $_SESSION['user_role'] !== 'student') {
    header("Location: ../../login.html");
    exit();
}

require_once '../../../../../data/db_connection.php';

$view = isset($_GET['view']) ? $_GET['view'] : 'home';
?>
<!DOCTYPE html>
<html lang="en">

<head>
    <title>Student Dashboard | UniEvent</title>
    <link rel="stylesheet" href="user_dashboard.css">
    <script src="https://ajax.googleapis.com/ajax/libs/jquery/2.1.1/jquery.min.js"></script>
    <style>
        .content-area {
            padding: 20px;
            background-color: transparent !important;
            min-height: 80vh;
            border-radius: 8px;
            margin-top: 20px;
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
                $allowed_views = ['home', 'my_registrations', 'profile'];
                if (in_array($view, $allowed_views)) {
                    include "includes/{$view}.php";
                } else {
                    echo "<h2 style='color:#fff;'>404 Not Found</h2><p style='color:#fff;'>The requested view does not exist.</p>";
                }
                ?>
            </div>
        </div>
    </div>
</body>
</html>