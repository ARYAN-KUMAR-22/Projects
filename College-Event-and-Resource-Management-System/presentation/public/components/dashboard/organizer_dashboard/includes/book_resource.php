<h2>Book a Resource</h2>
<?php
// Get OrganizerID
$user_id = $_SESSION['user_id'];
$org_sql = "SELECT OrganizerID FROM ORGANIZER WHERE UserID = ?";
$stmt = mysqli_prepare($conn, $org_sql);
mysqli_stmt_bind_param($stmt, "i", $user_id);
mysqli_stmt_execute($stmt);
$org_result = mysqli_stmt_get_result($stmt);
$organizer_id = mysqli_fetch_assoc($org_result)['OrganizerID'];

// Handle Form Submission
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['book_resource'])) {
    $event_id = intval($_POST['event_id']);
    $resource_id = intval($_POST['resource_id']);
    $booking_date = $_POST['booking_date'];
    $start_time = $_POST['start_time'];
    $end_time = $_POST['end_time'];
    $purpose = trim($_POST['purpose']);
    
    // Default Status is "Pending Approval", RequestedByID can be NULL since the linkage is via EventID which implies the Organizer
    $insert_sql = "INSERT INTO BOOKING (BookingDate, StartTime, EndTime, Purpose, Status, EventID, ResourceID) 
                   VALUES (?, ?, ?, ?, 'Pending Approval', ?, ?)";
    $insert_stmt = mysqli_prepare($conn, $insert_sql);
    mysqli_stmt_bind_param($insert_stmt, "ssssii", $booking_date, $start_time, $end_time, $purpose, $event_id, $resource_id);
    
    if (mysqli_stmt_execute($insert_stmt)) {
        echo "<p style='color: green; font-weight: bold;'>Resource booking requested successfully! Waiting for approval.</p>";
    } else {
        echo "<p style='color: red;'>Failed to book resource: " . mysqli_error($conn) . "</p>";
    }
}

// Fetch Organizer's Events
$events_sql = "SELECT EventID, EventName FROM EVENT WHERE OrganizerID = ? AND Status != 'Cancelled'";
$e_stmt = mysqli_prepare($conn, $events_sql);
mysqli_stmt_bind_param($e_stmt, "i", $organizer_id);
mysqli_stmt_execute($e_stmt);
$events_res = mysqli_stmt_get_result($e_stmt);

// Fetch Available Resources
$resources_sql = "SELECT ResourceID, ResourceName, ResourceType, LocationID FROM RESOURCE";
$r_stmt = mysqli_prepare($conn, $resources_sql);
mysqli_stmt_execute($r_stmt);
$resources_res = mysqli_stmt_get_result($r_stmt);
?>

<form action="?view=book_resource" method="POST">
    <label>Select Event</label>
    <select name="event_id" required>
        <option value="">-- Choose an Event --</option>
        <?php while($e = mysqli_fetch_assoc($events_res)): ?>
            <option value="<?= $e['EventID'] ?>"><?= htmlspecialchars($e['EventName']) ?></option>
        <?php endwhile; ?>
    </select>
    
    <label>Select Resource</label>
    <select name="resource_id" required>
        <option value="">-- Choose a Resource --</option>
        <?php while($r = mysqli_fetch_assoc($resources_res)): ?>
            <option value="<?= $r['ResourceID'] ?>"><?= htmlspecialchars($r['ResourceName']) ?> (<?= htmlspecialchars($r['ResourceType']) ?>)</option>
        <?php endwhile; ?>
    </select>
    
    <label>Booking Date</label>
    <input type="date" name="booking_date" required>
    
    <label>Start Time</label>
    <input type="time" name="start_time" required>
    
    <label>End Time</label>
    <input type="time" name="end_time" required>
    
    <label>Purpose of Booking</label>
    <textarea name="purpose" rows="3" placeholder="Briefly describe why you need this resource..." required></textarea>
    
    <button type="submit" name="book_resource">Submit Booking Request</button>
</form>
