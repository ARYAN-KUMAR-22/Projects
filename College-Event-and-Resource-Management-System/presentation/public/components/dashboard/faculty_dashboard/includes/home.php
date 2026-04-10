<style>
    .dashboard-cards {
        display: flex;
        gap: 20px;
        margin-top: 20px;
        flex-wrap: wrap;
    }

    .card {
        background: white;
        padding: 20px;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        flex: 1;
        min-width: 200px;
        text-align: center;
        border-top: 4px solid #dc3545;
    }

    .card h3 {
        margin: 0;
        font-size: 1.1rem;
        color: #555;
        text-transform: uppercase;
        letter-spacing: 1px;
    }

    .card .value {
        font-size: 2.5rem;
        font-weight: bold;
        color: #333;
        margin-top: 15px;
    }
</style>

<h2>Faculty Overview</h2>
<?php
// Get Staff Profile from the bridging table natively matching the DB structural flow
$user_id = $_SESSION['user_id'];
$staff_sql = "SELECT StaffID, FirstName, LastName FROM STAFF WHERE UserID = ?";
$stmt = mysqli_prepare($conn, $staff_sql);
mysqli_stmt_bind_param($stmt, "i", $user_id);
mysqli_stmt_execute($stmt);
$staff_result = mysqli_stmt_get_result($stmt);

if ($staff_row = mysqli_fetch_assoc($staff_result)) {
    echo "<p>Welcome back, Professor <strong>" . htmlspecialchars($staff_row['FirstName'] . " " . $staff_row['LastName']) . "</strong>! (" . htmlspecialchars($faculty_dept_name) . " Department)</p>";

    // Quick Stats
    // Pending Events
    $pe_sql = "SELECT COUNT(*) as cnt FROM EVENT WHERE Status = 'Pending Approval'";
    $pe_res = mysqli_query($conn, $pe_sql);
    $pending_events = mysqli_fetch_assoc($pe_res)['cnt'];

    // Pending Bookings
    $pb_sql = "SELECT COUNT(*) as cnt FROM BOOKING b JOIN RESOURCE r ON b.ResourceID = r.ResourceID WHERE (b.Status = 'Pending Approval' OR b.Status = 'Pending')";
    $pb_res = mysqli_query($conn, $pb_sql);
    $pending_bookings = mysqli_fetch_assoc($pb_res)['cnt'];

    // Total Active Students
    $st_sql = "SELECT COUNT(*) as cnt FROM STUDENT";
    $st_res = mysqli_query($conn, $st_sql);
    $total_students = mysqli_fetch_assoc($st_res)['cnt'];

    // Total Resources
    $rc_sql = "SELECT COUNT(*) as cnt FROM RESOURCE";
    $rc_res = mysqli_query($conn, $rc_sql);
    $total_resources = mysqli_fetch_assoc($rc_res)['cnt'];

    echo "<div class='dashboard-cards'>";

    echo "<div class='card' style='border-top-color: orange;'>";
    echo "<h3>Events Pending</h3>";
    echo "<div class='value'>{$pending_events}</div>";
    echo "</div>";

    echo "<div class='card' style='border-top-color: orange;'>";
    echo "<h3>Bookings Pending</h3>";
    echo "<div class='value'>{$pending_bookings}</div>";
    echo "</div>";

    echo "<div class='card' style='border-top-color: #007BFF;'>";
    echo "<h3>Total Students</h3>";
    echo "<div class='value'>{$total_students}</div>";
    echo "</div>";

    echo "<div class='card' style='border-top-color: #28a745;'>";
    echo "<h3>Total Resources</h3>";
    echo "<div class='value'>{$total_resources}</div>";
    echo "</div>";

    echo "</div>";
} else {
    echo "<p style='color:red;'>Error: Faculty profile not fully configured. Please contact IT.</p>";
}
?>