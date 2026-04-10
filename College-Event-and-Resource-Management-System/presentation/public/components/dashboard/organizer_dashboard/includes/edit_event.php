<h2>Edit Event</h2>
<?php
if (!isset($_GET['id'])) {
    echo "<p style='color:red;'>No Event ID provided.</p>";
    return;
}
$event_id = intval($_GET['id']);

// Get OrganizerID
$user_id = $_SESSION['user_id'];
$org_sql = "SELECT OrganizerID FROM ORGANIZER WHERE UserID = ?";
$stmt = mysqli_prepare($conn, $org_sql);
mysqli_stmt_bind_param($stmt, "i", $user_id);
mysqli_stmt_execute($stmt);
$org_result = mysqli_stmt_get_result($stmt);
$organizer_id = mysqli_fetch_assoc($org_result)['OrganizerID'];

// Handle Form Submission for Update
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['update_event'])) {
    $event_name = trim($_POST['event_name']);
    $event_type = trim($_POST['event_type']);
    $start_date = $_POST['start_date'];
    $end_date = $_POST['end_date'];
    $location = trim($_POST['location']);
    $expected_attendance = intval($_POST['expected_attendance']);
    $description = trim($_POST['description']);
    $status = trim($_POST['status']);

    $update_sql = "UPDATE EVENT SET EventName=?, EventType=?, StartDate=?, EndDate=?, Location=?, Description=?, ExpectedAttendance=?, Status=? WHERE EventID=? AND OrganizerID=?";
    $update_stmt = mysqli_prepare($conn, $update_sql);
    mysqli_stmt_bind_param($update_stmt, "ssssssisii", $event_name, $event_type, $start_date, $end_date, $location, $description, $expected_attendance, $status, $event_id, $organizer_id);

    if (mysqli_stmt_execute($update_stmt)) {
        echo "<p style='color: green; font-weight: bold;'>Event updated successfully! <a href='?view=manage_events'>Go back to Manage Events</a></p>";
    } else {
        echo "<p style='color: red;'>Failed to update event: " . mysqli_error($conn) . "</p>";
    }
}

// Fetch Current Event Details
$event_sql = "SELECT * FROM EVENT WHERE EventID=? AND OrganizerID=?";
$e_stmt = mysqli_prepare($conn, $event_sql);
mysqli_stmt_bind_param($e_stmt, "ii", $event_id, $organizer_id);
mysqli_stmt_execute($e_stmt);
$event_res = mysqli_stmt_get_result($e_stmt);

if ($event = mysqli_fetch_assoc($event_res)) {
    ?>

    <form action="?view=edit_event&id=<?php echo $event['EventID']; ?>" method="POST">
        <label>Event Name</label>
        <input type="text" name="event_name" value="<?php echo htmlspecialchars($event['EventName']); ?>" required>

        <label>Event Type</label>
        <select name="event_type" required>
            <option value="Workshop" <?php if ($event['EventType'] == 'Workshop')
                echo 'selected'; ?>>Workshop</option>
            <option value="Seminar" <?php if ($event['EventType'] == 'Seminar')
                echo 'selected'; ?>>Seminar</option>
            <option value="Hackathon" <?php if ($event['EventType'] == 'Hackathon')
                echo 'selected'; ?>>Hackathon</option>
            <option value="Cultural" <?php if ($event['EventType'] == 'Cultural')
                echo 'selected'; ?>>Cultural</option>
            <option value="Sports" <?php if ($event['EventType'] == 'Sports')
                echo 'selected'; ?>>Sports</option>
            <option value="Other" <?php if ($event['EventType'] == 'Other')
                echo 'selected'; ?>>Other</option>
        </select>

        <label>Start Date</label>
        <input type="date" name="start_date" value="<?php echo htmlspecialchars($event['StartDate']); ?>" required>

        <label>End Date</label>
        <input type="date" name="end_date" value="<?php echo htmlspecialchars($event['EndDate']); ?>" required>

        <label>Location / Venue</label>
        <input type="text" name="location" value="<?php echo htmlspecialchars($event['Location']); ?>" required>

        <label>Expected Attendance</label>
        <input type="number" name="expected_attendance" min="1"
            value="<?php echo htmlspecialchars($event['ExpectedAttendance']); ?>" required>

        <label>Description</label>
        <textarea name="description" rows="5" required><?php echo htmlspecialchars($event['Description']); ?></textarea>

        <label>Status</label>
        <select name="status" required>
            <?php if ($event['Status'] == 'Pending Approval'): ?>
                <option value="Pending Approval" selected>Pending Approval</option>
            <?php endif; ?>
            <option value="Upcoming" <?php if ($event['Status'] == 'Upcoming')
                echo 'selected'; ?>>Upcoming</option>
            <option value="Ongoing" <?php if ($event['Status'] == 'Ongoing')
                echo 'selected'; ?>>Ongoing</option>
            <option value="Completed" <?php if ($event['Status'] == 'Completed')
                echo 'selected'; ?>>Completed</option>
            <option value="Cancelled" <?php if ($event['Status'] == 'Cancelled')
                echo 'selected'; ?>>Cancelled</option>
        </select>

        <button type="submit" name="update_event">Update Event</button>
        <button type="button" onclick="window.location.href='?view=manage_events'"
            style="background-color:#ccc; color:#333;">Back to Events</button>
    </form>

    <?php
} else {
    echo "<p style='color:red;'>Event not found or you do not have permission to edit it.</p>";
}
?>