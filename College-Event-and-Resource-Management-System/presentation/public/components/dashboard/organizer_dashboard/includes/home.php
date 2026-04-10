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
        border-top: 4px solid #007BFF;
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

<h2>Dashboard Overview</h2>
<?php
// Get OrganizerID based on logged-in UserID
$user_id = $_SESSION['user_id'];
$org_sql = "SELECT OrganizerID, Name FROM ORGANIZER WHERE UserID = ?";
$stmt = mysqli_prepare($conn, $org_sql);
mysqli_stmt_bind_param($stmt, "i", $user_id);
mysqli_stmt_execute($stmt);
$org_result = mysqli_stmt_get_result($stmt);

if ($org_row = mysqli_fetch_assoc($org_result)) {
    $organizer_id = $org_row['OrganizerID'];

    // Total events created
    $events_sql = "SELECT COUNT(*) as total_events FROM EVENT WHERE OrganizerID = ?";
    $e_stmt = mysqli_prepare($conn, $events_sql);
    mysqli_stmt_bind_param($e_stmt, "i", $organizer_id);
    mysqli_stmt_execute($e_stmt);
    $events_res = mysqli_stmt_get_result($e_stmt);
    $total_events = mysqli_fetch_assoc($events_res)['total_events'];

    // Total upcoming events
    $upcoming_sql = "SELECT COUNT(*) as upcoming FROM EVENT WHERE OrganizerID = ? AND StartDate >= CURDATE()";
    $u_stmt = mysqli_prepare($conn, $upcoming_sql);
    mysqli_stmt_bind_param($u_stmt, "i", $organizer_id);
    mysqli_stmt_execute($u_stmt);
    $upcoming_res = mysqli_stmt_get_result($u_stmt);
    $upcoming_events = mysqli_fetch_assoc($upcoming_res)['upcoming'];

    // Total participants
    $part_sql = "SELECT COUNT(p.ParticipantID) as total_participants 
                 FROM PARTICIPANT p 
                 JOIN EVENT e ON p.EventID = e.EventID 
                 WHERE e.OrganizerID = ?";
    $p_stmt = mysqli_prepare($conn, $part_sql);
    mysqli_stmt_bind_param($p_stmt, "i", $organizer_id);
    mysqli_stmt_execute($p_stmt);
    $part_res = mysqli_stmt_get_result($p_stmt);
    $total_participants = mysqli_fetch_assoc($part_res)['total_participants'];

    echo "<p>Welcome back, <strong>" . htmlspecialchars($org_row['Name']) . "</strong>!</p>";

    echo "<div class='dashboard-cards'>";

    // Total Events Card
    echo "<div class='card'>";
    echo "<h3>Total Events</h3>";
    echo "<div class='value'>{$total_events}</div>";
    echo "</div>";

    // Upcoming Events Card
    echo "<div class='card'>";
    echo "<h3>Upcoming Events</h3>";
    echo "<div class='value'>{$upcoming_events}</div>";
    echo "</div>";

    // Total Participants Card
    echo "<div class='card'>";
    echo "<h3>Total Registrations</h3>";
    echo "<div class='value'>{$total_participants}</div>";
    echo "</div>";

    echo "</div>";
} else {
    echo "<p style='color:red;'>Error: Organizer profile not found. Please contact an administrator.</p>";
}
?>