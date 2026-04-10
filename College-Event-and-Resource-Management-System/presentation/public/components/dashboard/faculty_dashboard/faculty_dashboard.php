<?php
session_start();
// Security Gatekeeper
if (!isset($_SESSION['user_id']) || $_SESSION['user_role'] !== 'faculty') {
    header("Location: ../../login.html");
    exit();
}

require_once '../../../../../data/db_connection.php';

// Fetch Faculty DeptID globally mapped safely via STAFF table bridge.
$fac_user_id = $_SESSION['user_id'];
$fac_global = mysqli_query($conn, "SELECT s.DeptID, d.DeptName FROM STAFF s LEFT JOIN COLLEGE_DEPARTMENT d ON s.DeptID = d.DeptID WHERE s.UserID = $fac_user_id");
if ($fac_data = mysqli_fetch_assoc($fac_global)) {
    $faculty_dept_id = $fac_data['DeptID'];
    $faculty_dept_name = $fac_data['DeptName'] ?: 'Unassigned Department';
} else {
    $faculty_dept_id = null;
    $faculty_dept_name = 'Unassigned Department';
}

$view = isset($_GET['view']) ? $_GET['view'] : 'home';
?>
<!DOCTYPE html>
<html lang="en">

<head>
    <link rel="stylesheet" href="index.css">
    <title>Faculty Dashboard | UniEvent</title>
    <link rel="stylesheet" href="faculty_dashboard.css">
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
        form input, form select, form textarea {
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
        table, th, td {
            border: 1px solid #ddd;
        }
        th, td {
            padding: 10px;
            text-align: left;
        }
        th {
            background-color: #f2f2f2;
        }
        .action-btn {
            padding: 5px 10px;
            border: none;
            border-radius: 3px;
            cursor: pointer;
            color: white;
            text-decoration: none;
        }
        .btn-approve { background-color: green; }
        .btn-reject { background-color: red; }
        .btn-edit { background-color: #ffcc00; color: black; }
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
                $allowed_views = ['home', 'manage_resources', 'approve_events', 'approve_bookings', 'monitor_events', 'monitor_students', 'upload_csv'];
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