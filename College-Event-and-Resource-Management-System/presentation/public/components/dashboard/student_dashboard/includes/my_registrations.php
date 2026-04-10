<h2>My Registrations</h2>
<p>Keep track of all the events you're attending and check your approval status.</p>

<?php
// Get Student ID
$user_id = $_SESSION['user_id'];
$s_sql = "SELECT StudentID FROM STUDENT WHERE UserID = ?";
$s_stmt = mysqli_prepare($conn, $s_sql);
mysqli_stmt_bind_param($s_stmt, "i", $user_id);
mysqli_stmt_execute($s_stmt);
$student_id = mysqli_fetch_assoc(mysqli_stmt_get_result($s_stmt))['StudentID'];

// Fetch Participant records
$part_sql = "
    SELECT p.*, e.EventName, e.EventType, e.StartDate, e.Location, o.Name as OrgName
    FROM PARTICIPANT p
    JOIN EVENT e ON p.EventID = e.EventID
    JOIN ORGANIZER o ON e.OrganizerID = o.OrganizerID
    WHERE p.StudentID = ?
    ORDER BY p.RegistrationDate DESC
";
$p_stmt = mysqli_prepare($conn, $part_sql);
mysqli_stmt_bind_param($p_stmt, "i", $student_id);
mysqli_stmt_execute($p_stmt);
$registrations = mysqli_stmt_get_result($p_stmt);

if (mysqli_num_rows($registrations) > 0) {
    echo "<div class='card-container' style='margin-top:20px;'>";
    
    while ($row = mysqli_fetch_assoc($registrations)) {
        
        $status = $row['PaymentStatus'] ?? 'Pending';
        $border_color = '#ccc';
        $bg_color = 'white';
        $status_color = '#555';
        $status_text = 'Pending Organizer Approval';
        
        if ($status === 'Paid' || $status === 'Approved') {
            $border_color = '#28a745';
            $bg_color = '#f6ffed';
            $status_color = '#28a745';
            $status_text = 'Seat Confirmed!';
        } else if ($status === 'Rejected') {
            $border_color = '#dc3545';
            $bg_color = '#fff1f0';
            $status_color = '#dc3545';
            $status_text = 'Registration Declined';
        }
        
        echo "<div class='card' style='border: 2px solid {$border_color}; background-color: {$bg_color}; flex-basis: calc(33.333% - 20px); min-width: 250px;'>";
        echo "<h3 style='color: #1e3c72 !important; font-size: 18px !important; margin-bottom: 5px;'>".htmlspecialchars($row['EventName'])."</h3>";
        echo "<p style='font-size: 12px; color: #777; margin-bottom: 15px;'>Organized by: ".htmlspecialchars($row['OrgName'])."</p>";
        
        echo "<p><strong>Type:</strong> ".htmlspecialchars($row['EventType'])."</p>";
        echo "<p><strong>Date:</strong> ".htmlspecialchars($row['StartDate'])."</p>";
        echo "<p><strong>Location:</strong> ".htmlspecialchars($row['Location'])."</p>";
        
        echo "<div style='margin-top: 20px; padding-top: 15px; border-top: 1px dashed #ccc;'>";
        echo "<p style='font-size: 11px; color:#999; text-transform:uppercase;'>Registration Status</p>";
        echo "<h4 style='color: {$status_color}; margin-top:5px; font-weight: bold;'>{$status_text}</h4>";
        echo "</div>";
        
        echo "</div>";
    }
    
    echo "</div>";
} else {
    echo "<div style='padding: 20px; background: #e6f7ff; border: 1px solid #91d5ff; border-radius: 5px; color: #1890ff; margin-top:20px;'>
            You haven't registered for any events yet. Check out the Dashboard Overview to find opportunities!
          </div>";
}
?>
