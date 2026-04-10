<h2>Event Participants & Approvals</h2>
<p>Review student registrations and manage their approval/payment status.</p>

<?php
// Get OrganizerID
$user_id = $_SESSION['user_id'];
$org_sql = "SELECT OrganizerID FROM ORGANIZER WHERE UserID = ?";
$stmt = mysqli_prepare($conn, $org_sql);
mysqli_stmt_bind_param($stmt, "i", $user_id);
mysqli_stmt_execute($stmt);
$org_result = mysqli_stmt_get_result($stmt);
$organizer_id = mysqli_fetch_assoc($org_result)['OrganizerID'];

// Handle Participant Approval Update
if (isset($_GET['action']) && isset($_GET['id']) && isset($_GET['status'])) {
    $part_id = intval($_GET['id']);
    $new_status = $_GET['status']; // e.g. 'Paid', 'Pending', 'Rejected'
    
    // Ensure the participant belongs to an event owned by this organizer
    $upd_sql = "
        UPDATE PARTICIPANT p 
        JOIN EVENT e ON p.EventID = e.EventID 
        SET p.PaymentStatus = ? 
        WHERE p.ParticipantID = ? AND e.OrganizerID = ?
    ";
    $u_stmt = mysqli_prepare($conn, $upd_sql);
    mysqli_stmt_bind_param($u_stmt, "sii", $new_status, $part_id, $organizer_id);
    if (mysqli_stmt_execute($u_stmt) && mysqli_stmt_affected_rows($u_stmt) > 0) {
        echo "<p style='color: green; font-weight: bold;'>Participant status updated to {$new_status}!</p>";
    }
}

// Fetch participants for this organizer's events
$part_sql = "
    SELECT p.ParticipantID, s.FirstName, s.LastName, s.Email, e.EventName, p.RegistrationDate, p.PaymentStatus
    FROM PARTICIPANT p
    JOIN STUDENT s ON p.StudentID = s.StudentID
    JOIN EVENT e ON p.EventID = e.EventID
    WHERE e.OrganizerID = ?
    ORDER BY p.RegistrationDate DESC
";
$p_stmt = mysqli_prepare($conn, $part_sql);
mysqli_stmt_bind_param($p_stmt, "i", $organizer_id);
mysqli_stmt_execute($p_stmt);
$participants = mysqli_stmt_get_result($p_stmt);

if (mysqli_num_rows($participants) > 0) {
    echo "<table>";
    echo "<tr><th>Reg ID</th><th>Student Name</th><th>Email</th><th>Event</th><th>Date</th><th>Status</th><th>Actions</th></tr>";
    
    while ($row = mysqli_fetch_assoc($participants)) {
        echo "<tr>";
        echo "<td>" . $row['ParticipantID'] . "</td>";
        echo "<td><strong>" . htmlspecialchars($row['FirstName'] . " " . $row['LastName']) . "</strong></td>";
        echo "<td>" . htmlspecialchars($row['Email']) . "</td>";
        echo "<td>" . htmlspecialchars($row['EventName']) . "</td>";
        echo "<td>" . htmlspecialchars($row['RegistrationDate']) . "</td>";
        
        $pStatus = $row['PaymentStatus'] ?? 'Pending';
        $pColor = '#333';
        if ($pStatus === 'Pending') $pColor = 'orange';
        if ($pStatus === 'Paid' || $pStatus === 'Approved') $pColor = 'green';
        if ($pStatus === 'Rejected') $pColor = 'red';
        
        echo "<td style='color: {$pColor}; font-weight: bold;'>" . htmlspecialchars($pStatus) . "</td>";
        
        echo "<td>";
        if ($pStatus !== 'Paid') {
            echo "<a href='?view=participants&action=update&id=" . $row['ParticipantID'] . "&status=Paid' class='action-btn btn-approve' style='background:green; margin-right:5px;'>Approve (Paid)</a>";
        }
        if ($pStatus !== 'Rejected') {
            echo "<a href='?view=participants&action=update&id=" . $row['ParticipantID'] . "&status=Rejected' class='action-btn btn-reject' style='background:red;'>Reject</a>";
        }
        echo "</td>";
        echo "</tr>";
    }
    
    echo "</table>";
} else {
    echo "<p>No participants have registered for your events yet.</p>";
}
?>
