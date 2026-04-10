<h2>Approve Resource Bookings</h2>
<?php
// Handle Approval/Rejection
if (isset($_GET['action']) && isset($_GET['id'])) {
    $booking_id = intval($_GET['id']);
    $new_status = null;
    
    if ($_GET['action'] == 'approve') $new_status = 'Approved';
    if ($_GET['action'] == 'reject') $new_status = 'Rejected';
    
    if ($new_status) {
        $upd_sql = "UPDATE BOOKING SET Status = ? WHERE BookingID = ? AND Status = 'Pending Approval'";
        $u_stmt = mysqli_prepare($conn, $upd_sql);
        mysqli_stmt_bind_param($u_stmt, "si", $new_status, $booking_id);
        if (mysqli_stmt_execute($u_stmt) && mysqli_stmt_affected_rows($u_stmt) > 0) {
            echo "<p style='color: green; font-weight:bold;'>Booking successfully {$new_status}!</p>";
        }
    }
}

// Fetch Pending Bookings
$pending_sql = "
    SELECT b.*, r.ResourceName, r.ResourceType, e.EventName, o.Name as OrganizerName
    FROM BOOKING b
    JOIN RESOURCE r ON b.ResourceID = r.ResourceID
    JOIN EVENT e ON b.EventID = e.EventID
    JOIN ORGANIZER o ON e.OrganizerID = o.OrganizerID
    WHERE (b.Status = 'Pending Approval' OR b.Status = 'Pending') 
    ORDER BY b.BookingDate ASC, b.StartTime ASC
";
$pending_res = mysqli_query($conn, $pending_sql);

if (mysqli_num_rows($pending_res) > 0):
?>
<table>
    <tr><th>ID</th><th>Resource</th><th>Event</th><th>Organizer</th><th>Purpose</th><th>Dates & Times</th><th>Action</th></tr>
    <?php while($row = mysqli_fetch_assoc($pending_res)): ?>
        <tr>
            <td><?= $row['BookingID'] ?></td>
            <td><?= htmlspecialchars($row['ResourceName'] . " (" . $row['ResourceType'] . ")") ?></td>
            <td><?= htmlspecialchars($row['EventName']) ?></td>
            <td><?= htmlspecialchars($row['OrganizerName']) ?></td>
            <td><?= htmlspecialchars($row['Purpose']) ?></td>
            <td><?= htmlspecialchars($row['BookingDate']) ?> <br><small><?= htmlspecialchars($row['StartTime']) ?> - <?= htmlspecialchars($row['EndTime']) ?></small></td>
            <td>
                <a href="?view=approve_bookings&action=approve&id=<?= $row['BookingID'] ?>" class="action-btn btn-approve" onclick="return confirm('Approve this resource booking?');">Approve</a>
                <a href="?view=approve_bookings&action=reject&id=<?= $row['BookingID'] ?>" class="action-btn btn-reject" onclick="return confirm('Reject this booking?');">Reject</a>
            </td>
        </tr>
    <?php endwhile; ?>
</table>
<?php else: ?>
    <div style="padding: 20px; background: #e8f5e9; border: 1px solid #c8e6c9; border-radius: 5px; color: #2e7d32;">
        <strong>All clear!</strong> There are no pending resource booking requests.
    </div>
<?php endif; ?>
