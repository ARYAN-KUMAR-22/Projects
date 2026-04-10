<h2>Student Overview</h2>
<p>Track your event participation and discover new opportunities across campus!</p>
<?php
$user_id = $_SESSION['user_id'];
$s_sql = "SELECT StudentID FROM STUDENT WHERE UserID = ?";
$s_stmt = mysqli_prepare($conn, $s_sql);
mysqli_stmt_bind_param($s_stmt, "i", $user_id);
mysqli_stmt_execute($s_stmt);
$student_id = mysqli_fetch_assoc(mysqli_stmt_get_result($s_stmt))['StudentID'];

// Handle Quick Registration
if (isset($_GET['action']) && $_GET['action'] == 'register' && isset($_GET['event_id'])) {
    $e_id = intval($_GET['event_id']);
    $reg_date = date('Y-m-d');

    // Check if duplicate
    $chk_sql = "SELECT * FROM PARTICIPANT WHERE EventID = ? AND StudentID = ?";
    $c_stmt = mysqli_prepare($conn, $chk_sql);
    mysqli_stmt_bind_param($c_stmt, "ii", $e_id, $student_id);
    mysqli_stmt_execute($c_stmt);
    if (mysqli_num_rows(mysqli_stmt_get_result($c_stmt)) > 0) {
        echo "<p style='color:orange;'>You are already registered for this event.</p>";
    } else {
        $r_sql = "INSERT INTO PARTICIPANT (EventID, StudentID, RegistrationDate, PaymentStatus) VALUES (?, ?, ?, 'Pending')";
        $r_stmt = mysqli_prepare($conn, $r_sql);
        mysqli_stmt_bind_param($r_stmt, "iis", $e_id, $student_id, $reg_date);
        if (mysqli_stmt_execute($r_stmt)) {
            echo "<p style='color:green; font-weight:bold;'>Registration successful! Status is Pending approval by the Organizer.</p>";
        }
    }
}


// Dashboard Stats and Registered Events
$student_registered_events = [];
$reg_list_sql = "SELECT EventID FROM PARTICIPANT WHERE StudentID = ?";
$rl_stmt = mysqli_prepare($conn, $reg_list_sql);
mysqli_stmt_bind_param($rl_stmt, "i", $student_id);
mysqli_stmt_execute($rl_stmt);
$rl_res = mysqli_stmt_get_result($rl_stmt);
$total_registered = mysqli_num_rows($rl_res);
while ($reg_row = mysqli_fetch_assoc($rl_res)) {
    $student_registered_events[$reg_row['EventID']] = true;
}

$up_sql = "SELECT COUNT(*) as c FROM EVENT WHERE Status = 'Upcoming'";
$up_res = mysqli_query($conn, $up_sql);
$total_upcoming = mysqli_fetch_assoc($up_res)['c'];

echo "<div class='card-container'>
        <div class='card'>
            <h3>My Registrations</h3>
            <div class='value'>{$total_registered}</div>
        </div>
        <div class='card'>
            <h3>Available Events</h3>
            <div class='value'>{$total_upcoming}</div>
        </div>
      </div>";


// Events Directory Table (Color Coded Dates)
echo "<h3>Campus Event Directory</h3>";

$ev_sql = "SELECT e.*, o.Name as OrgName 
           FROM EVENT e 
           JOIN ORGANIZER o ON e.OrganizerID = o.OrganizerID 
           WHERE e.Status != 'Pending Approval' AND e.Status != 'Rejected'
           ORDER BY e.StartDate DESC";
$ev_res = mysqli_query($conn, $ev_sql);

if (mysqli_num_rows($ev_res) > 0) {
    echo "<table>";
    echo "<tr><th>Event</th><th>Category</th><th>Organizer</th><th>Dates & Location</th><th>Status</th><th>Join</th></tr>";

    $today = date('Y-m-d');

    while ($row = mysqli_fetch_assoc($ev_res)) {
        // Color System logic
        $start = $row['StartDate'];
        $end = $row['EndDate'];

        $row_bgcolor = "";
        $status_label = "";
        $status_color = "";

        if ($end < $today) {
            // Already happened
            $row_bgcolor = "background-color: #f7f7f7;";
            $status_label = "Past Event";
            $status_color = "gray";
        } else if ($start <= $today && $end >= $today) {
            // Happening right now
            $row_bgcolor = "background-color: #e6f7ff;";
            $status_label = "Ongoing Now";
            $status_color = "#007BFF";
        } else {
            // Upcoming
            $row_bgcolor = "background-color: #f6ffed;";
            $status_label = "Upcoming";
            $status_color = "green";
        }

        if ($row['Status'] == 'Cancelled') {
            $row_bgcolor = "background-color: #fff1f0;";
            $status_label = "Cancelled";
            $status_color = "red";
        }

        echo "<tr style='{$row_bgcolor}'>";
        echo "<td><strong>" . htmlspecialchars($row['EventName']) . "</strong></td>";
        echo "<td>" . htmlspecialchars($row['EventType']) . "</td>";
        echo "<td>" . htmlspecialchars($row['OrgName']) . "</td>";
        echo "<td>" . htmlspecialchars($row['Location']) . "<br><small>{$start} to {$end}</small></td>";
        echo "<td style='color:{$status_color}; font-weight:bold;'>{$status_label}</td>";

        echo "<td>";
        if (isset($student_registered_events[$row['EventID']])) {
            echo "<span class='badge-registered'>Registered</span>";
        } else if ($status_label === 'Upcoming' || $status_label === 'Ongoing Now') {
            echo "<a href='?view=home&action=register&event_id={$row['EventID']}' class='action-btn btn-register'>Register Now</a>";
        } else {
            echo "<span style='color:gray; font-size:12px;'>Registration Closed</span>";
        }
        echo "</td>";

        echo "</tr>";
    }
    echo "</table>";
} else {
    echo "<p>No events are currently listed on campus.</p>";
}
?>