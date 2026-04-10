<h2>My Resource Bookings</h2>
<?php
// Get OrganizerID
$user_id = $_SESSION['user_id'];
$org_sql = "SELECT OrganizerID FROM ORGANIZER WHERE UserID = ?";
$stmt = mysqli_prepare($conn, $org_sql);
mysqli_stmt_bind_param($stmt, "i", $user_id);
mysqli_stmt_execute($stmt);
$org_result = mysqli_stmt_get_result($stmt);
$organizer_id = mysqli_fetch_assoc($org_result)['OrganizerID'];

// Handle Booking Cancellation by Organizer
if (isset($_GET['action']) && $_GET['action'] === 'cancel_booking' && isset($_GET['id'])) {
    $cancel_id = intval($_GET['id']);
    // Ensure the booking belongs to one of the organizer's events before cancelling
    $cancel_sql = "UPDATE BOOKING b JOIN EVENT e ON b.EventID = e.EventID SET b.Status = 'Cancelled' WHERE b.BookingID = ? AND e.OrganizerID = ?";
    $c_stmt = mysqli_prepare($conn, $cancel_sql);
    mysqli_stmt_bind_param($c_stmt, "ii", $cancel_id, $organizer_id);
    if (mysqli_stmt_execute($c_stmt)) {
        echo "<p style='color: green; font-weight: bold;'>Booking successfully cancelled.</p>";
    }
}

// Fetch Organizer's Bookings
$bookings_sql = "
    SELECT b.BookingID, r.ResourceName, r.ResourceType, e.EventName, b.BookingDate, b.StartTime, b.EndTime, b.Status
    FROM BOOKING b
    JOIN EVENT e ON b.EventID = e.EventID
    JOIN RESOURCE r ON b.ResourceID = r.ResourceID
    WHERE e.OrganizerID = ?
    ORDER BY b.BookingDate DESC, b.StartTime DESC
";
$b_stmt = mysqli_prepare($conn, $bookings_sql);
mysqli_stmt_bind_param($b_stmt, "i", $organizer_id);
mysqli_stmt_execute($b_stmt);
$bookings = mysqli_stmt_get_result($b_stmt);

if (mysqli_num_rows($bookings) > 0) {
    echo "<table>";
    echo "<tr><th>Booking ID</th><th>Resource</th><th>Event</th><th>Date & Time</th><th>Approval Status</th><th>Actions</th></tr>";
    
    while ($row = mysqli_fetch_assoc($bookings)) {
        echo "<tr>";
        echo "<td>" . $row['BookingID'] . "</td>";
        echo "<td>" . htmlspecialchars($row['ResourceName'] . " (" . $row['ResourceType'] . ")") . "</td>";
        echo "<td>" . htmlspecialchars($row['EventName']) . "</td>";
        echo "<td>" . htmlspecialchars($row['BookingDate']) . "<br><small>" . htmlspecialchars($row['StartTime']) . " - " . htmlspecialchars($row['EndTime']) . "</small></td>";
        
        // Color code the status
        $statusStr = $row['Status'];
        $statusColor = '#333';
        if ($statusStr === 'Pending Approval' || $statusStr === 'Pending') $statusColor = 'orange';
        if ($statusStr === 'Approved') $statusColor = 'green';
        if ($statusStr === 'Rejected' || $statusStr === 'Cancelled') $statusColor = 'red';
        
        echo "<td style='color: {$statusColor}; font-weight: bold;'>" . htmlspecialchars($statusStr) . "</td>";
        
        echo "<td>";
        if ($statusStr !== 'Cancelled' && $statusStr !== 'Rejected') {
            echo "<a href='?view=my_bookings&action=cancel_booking&id=" . $row['BookingID'] . "' style='text-decoration:none;' onclick='return confirm(\"Are you sure you want to cancel this booking request?\");'><button style='background-color:red; color:white; padding: 5px 10px;'>Cancel Request</button></a>";
        } else {
            echo "<em>None</em>";
        }
        echo "</td>";
        echo "</tr>";
    }
    
    echo "</table>";
} else {
    echo "<p>You have not requested any resources for your events yet.</p>";
}
?>
