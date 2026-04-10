<h2>Approve Pending Events</h2>
<?php
// Handle Approval/Rejection
if (isset($_GET['action']) && isset($_GET['id'])) {
    $event_id = intval($_GET['id']);
    $new_status = null;
    
    if ($_GET['action'] == 'approve') $new_status = 'Upcoming';
    if ($_GET['action'] == 'reject') $new_status = 'Rejected';
    
    if ($new_status) {
        $upd_sql = "UPDATE EVENT SET Status = ? WHERE EventID = ? AND Status = 'Pending Approval'";
        $u_stmt = mysqli_prepare($conn, $upd_sql);
        mysqli_stmt_bind_param($u_stmt, "si", $new_status, $event_id);
        if (mysqli_stmt_execute($u_stmt) && mysqli_stmt_affected_rows($u_stmt) > 0) {
            echo "<p style='color: green; font-weight:bold;'>Event successfully {$new_status}!</p>";
        }
    }
}

// Fetch Pending Events
$pending_sql = "
    SELECT e.*, o.Name as OrganizerName 
    FROM EVENT e 
    JOIN ORGANIZER o ON e.OrganizerID = o.OrganizerID 
    WHERE e.Status = 'Pending Approval' 
    ORDER BY e.StartDate ASC
";
$pending_res = mysqli_query($conn, $pending_sql);

if (mysqli_num_rows($pending_res) > 0):
?>
<table>
    <tr><th>ID</th><th>Organizer</th><th>Event Name</th><th>Type</th><th>Dates</th><th>Location</th><th>Expected Att.</th><th>Action</th></tr>
    <?php while($row = mysqli_fetch_assoc($pending_res)): ?>
        <tr>
            <td><?= $row['EventID'] ?></td>
            <td><?= htmlspecialchars($row['OrganizerName']) ?></td>
            <td><?= htmlspecialchars($row['EventName']) ?></td>
            <td><?= htmlspecialchars($row['EventType']) ?></td>
            <td><?= htmlspecialchars($row['StartDate']) ?> to <?= htmlspecialchars($row['EndDate']) ?></td>
            <td><?= htmlspecialchars($row['Location']) ?></td>
            <td><?= $row['ExpectedAttendance'] ?></td>
            <td>
                <a href="?view=approve_events&action=approve&id=<?= $row['EventID'] ?>" class="action-btn btn-approve" onclick="return confirm('Approve this event?');">Approve</a>
                <a href="?view=approve_events&action=reject&id=<?= $row['EventID'] ?>" class="action-btn btn-reject" onclick="return confirm('Reject this event?');">Reject</a>
            </td>
        </tr>
    <?php endwhile; ?>
</table>
<?php else: ?>
    <div style="padding: 20px; background: #e8f5e9; border: 1px solid #c8e6c9; border-radius: 5px; color: #2e7d32;">
        <strong>All caught up!</strong> There are currently no events pending approval.
    </div>
<?php endif; ?>
