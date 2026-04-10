<h2>Manage My Events</h2>
<?php
// Get OrganizerID
$user_id = $_SESSION['user_id'];
$org_sql = "SELECT OrganizerID FROM ORGANIZER WHERE UserID = ?";
$stmt = mysqli_prepare($conn, $org_sql);
mysqli_stmt_bind_param($stmt, "i", $user_id);
mysqli_stmt_execute($stmt);
$org_result = mysqli_stmt_get_result($stmt);
$organizer_id = mysqli_fetch_assoc($org_result)['OrganizerID'];

// Handle Cancel Action
if (isset($_GET['action']) && $_GET['action'] === 'cancel' && isset($_GET['id'])) {
    $cancel_id = intval($_GET['id']);
    $cancel_sql = "UPDATE EVENT SET Status = 'Cancelled' WHERE EventID = ? AND OrganizerID = ?";
    $c_stmt = mysqli_prepare($conn, $cancel_sql);
    mysqli_stmt_bind_param($c_stmt, "ii", $cancel_id, $organizer_id);
    if (mysqli_stmt_execute($c_stmt)) {
        echo "<p style='color: green; font-weight: bold;'>Event successfully cancelled.</p>";
    }
}

// Fetch events
$events_sql = "SELECT * FROM EVENT WHERE OrganizerID = ? ORDER BY StartDate DESC";
$e_stmt = mysqli_prepare($conn, $events_sql);
mysqli_stmt_bind_param($e_stmt, "i", $organizer_id);
mysqli_stmt_execute($e_stmt);
$events = mysqli_stmt_get_result($e_stmt);

if (mysqli_num_rows($events) > 0) {
    echo "<table>";
    echo "<tr><th>Event ID</th><th>Name</th><th>Type</th><th>Date</th><th>Location</th><th>Status</th><th>Actions</th></tr>";

    while ($row = mysqli_fetch_assoc($events)) {
        echo "<tr>";
        echo "<td>" . $row['EventID'] . "</td>";
        echo "<td>" . htmlspecialchars($row['EventName']) . "</td>";
        echo "<td>" . htmlspecialchars($row['EventType']) . "</td>";
        echo "<td>" . htmlspecialchars($row['StartDate']) . " to " . htmlspecialchars($row['EndDate']) . "</td>";
        echo "<td>" . htmlspecialchars($row['Location']) . "</td>";

        $statusColor = $row['Status'] === 'Cancelled' ? 'red' : 'green';
        echo "<td style='color: {$statusColor}; font-weight: bold;'>" . htmlspecialchars($row['Status']) . "</td>";

        echo "<td>";
        if ($row['Status'] !== 'Cancelled') {
            echo "<a href='?view=edit_event&id=" . $row['EventID'] . "' style='text-decoration:none;'><button style='background-color:#ffcc00; color:black;'>Edit</button></a> ";
            echo "<a href='?view=manage_events&action=cancel&id=" . $row['EventID'] . "' style='text-decoration:none;' onclick='return confirm(\"Are you sure you want to cancel this event?\");'><button style='background-color:red; color:white;'>Cancel</button></a>";
        } else {
            echo "<em>Cancelled</em>";
        }
        echo "</td>";
        echo "</tr>";
    }

    echo "</table>";
} else {
    echo "<p>You have not created any events yet.</p>";
}
?>