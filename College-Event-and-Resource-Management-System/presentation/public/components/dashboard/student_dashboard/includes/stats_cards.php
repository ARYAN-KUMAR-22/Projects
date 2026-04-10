<?php
// Include the database connection
require_once __DIR__ . '/../../../../../../data/db_connection.php';

$registered_events_count = 0;
$upcoming_events_count = 0;
$pending_payments_count = 0;

$user_id = $_SESSION['user_id'];

if (isset($conn)) {
    // 1. Get total registered events for the logged-in student
    $query1 = "SELECT COUNT(*) as count FROM PARTICIPANT p 
               JOIN STUDENT s ON p.StudentID = s.StudentID 
               WHERE s.UserID = ?";
    $stmt1 = mysqli_prepare($conn, $query1);
    mysqli_stmt_bind_param($stmt1, "i", $user_id);
    mysqli_stmt_execute($stmt1);
    if ($row = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt1))) {
        $registered_events_count = $row['count'];
    }

    // 2. Get upcoming events for the student (StartDate is in the future)
    $query2 = "SELECT COUNT(*) as count FROM PARTICIPANT p 
               JOIN STUDENT s ON p.StudentID = s.StudentID 
               JOIN EVENT e ON p.EventID = e.EventID
               WHERE s.UserID = ? AND e.StartDate >= CURDATE()";
    $stmt2 = mysqli_prepare($conn, $query2);
    mysqli_stmt_bind_param($stmt2, "i", $user_id);
    mysqli_stmt_execute($stmt2);
    if ($row = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt2))) {
        $upcoming_events_count = $row['count'];
    }

    // 3. Get pending payments
    $query3 = "SELECT COUNT(*) as count FROM PARTICIPANT p 
               JOIN STUDENT s ON p.StudentID = s.StudentID 
               WHERE s.UserID = ? AND (p.PaymentStatus = 'Pending' OR p.PaymentStatus IS NULL)";
    $stmt3 = mysqli_prepare($conn, $query3);
    mysqli_stmt_bind_param($stmt3, "i", $user_id);
    mysqli_stmt_execute($stmt3);
    if ($row = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt3))) {
        $pending_payments_count = $row['count'];
    }
}
?>

<div class="stats-container">
    <div class="card">
        <h3><?php echo htmlspecialchars($registered_events_count); ?></h3>
        <p>Registered Events</p>
    </div>
    <div class="card">
        <h3><?php echo htmlspecialchars($upcoming_events_count); ?></h3>
        <p>Upcoming Events</p>
    </div>
    <div class="card">
        <h3><?php echo htmlspecialchars($pending_payments_count); ?></h3>
        <p>Pending Payments</p>
    </div>
</div>
