<h2>Create New Event</h2>
<?php
// Get OrganizerID
$user_id = $_SESSION['user_id'];
$org_sql = "SELECT OrganizerID FROM ORGANIZER WHERE UserID = ?";
$stmt = mysqli_prepare($conn, $org_sql);
mysqli_stmt_bind_param($stmt, "i", $user_id);
mysqli_stmt_execute($stmt);
$org_result = mysqli_stmt_get_result($stmt);
$organizer_id = mysqli_fetch_assoc($org_result)['OrganizerID'];

// Fetch Available Locations for Dropdown
$loc_sql = "SELECT LocationName, Capacity FROM LOCATION ORDER BY LocationName ASC";
$loc_res = mysqli_query($conn, $loc_sql);

// Fetch Available Departments for Targeting
$dept_sql = "SELECT DeptID, DeptName FROM COLLEGE_DEPARTMENT ORDER BY DeptName ASC";
$dept_res = mysqli_query($conn, $dept_sql);

// Handle Form Submission
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['create_event'])) {
    $event_name = trim($_POST['event_name']);
    $event_type = trim($_POST['event_type']);
    $start_date = $_POST['start_date'];
    $end_date = $_POST['end_date'];
    $location = trim($_POST['location']);
    $expected_attendance = intval($_POST['expected_attendance']);
    $description = trim($_POST['description']);
    $college_dept_id = intval($_POST['college_dept_id']);
    $background_link = trim($_POST['background_link'] ?? '');
    $poster_link = trim($_POST['poster_link'] ?? '');
    $is_featured = isset($_POST['is_featured']) ? 1 : 0;
    
    $insert_sql = "INSERT INTO EVENT (EventName, EventType, StartDate, EndDate, Location, Description, ExpectedAttendance, Status, OrganizerID, CollegeDeptID, BackgroundLink, PosterLink, IsFeatured) 
                   VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending Approval', ?, ?, ?, ?, ?)";
    $insert_stmt = mysqli_prepare($conn, $insert_sql);
    mysqli_stmt_bind_param($insert_stmt, "ssssssiiissi", $event_name, $event_type, $start_date, $end_date, $location, $description, $expected_attendance, $organizer_id, $college_dept_id, $background_link, $poster_link, $is_featured);
    
    if (mysqli_stmt_execute($insert_stmt)) {
        echo "<p style='color: green; font-weight: bold;'>Event created successfully! It is now pending Faculty approval.</p>";
    } else {
        echo "<p style='color: red;'>Failed to create event: " . mysqli_error($conn) . "</p>";
    }
}
?>

<form action="?view=create_event" method="POST">
    <label>Event Name</label>
    <input type="text" name="event_name" required>
    
    <label>Event Type</label>
    <select name="event_type" required>
        <option value="Workshop">Workshop</option>
        <option value="Seminar">Seminar</option>
        <option value="Hackathon">Hackathon</option>
        <option value="Cultural">Cultural</option>
        <option value="Sports">Sports</option>
        <option value="Other">Other</option>
    </select>
    
    <label>Target Academic Department</label>
    <select name="college_dept_id" required style="background: #f6ffed; border:1px solid #b7eb8f;">
        <option value="">-- Route Event To Specific Department --</option>
        <?php 
        if($dept_res) {
            mysqli_data_seek($dept_res, 0); 
            while($d = mysqli_fetch_assoc($dept_res)): 
        ?>
            <option value="<?= $d['DeptID'] ?>">
                <?= htmlspecialchars($d['DeptName']) ?>
            </option>
        <?php 
            endwhile; 
        }
        ?>
    </select>
    
    <label>Start Date</label>
    <input type="date" name="start_date" required>
    
    <label>End Date</label>
    <input type="date" name="end_date" required>
    
    <label>Location / Venue</label>
    <select name="location" required>
        <option value="">-- Select a Campus Venue --</option>
        <?php 
        if($loc_res) {
            mysqli_data_seek($loc_res, 0); 
            while($l = mysqli_fetch_assoc($loc_res)): 
        ?>
            <option value="<?= htmlspecialchars($l['LocationName']) ?>">
                <?= htmlspecialchars($l['LocationName']) ?> (<?= $l['Capacity'] ? $l['Capacity'] . ' seats' : 'Open' ?>)
            </option>
        <?php 
            endwhile; 
        }
        ?>
    </select>
    
    <label>Expected Attendance</label>
    <input type="number" name="expected_attendance" min="1" required>
    
    <label>Description</label>
    <textarea name="description" rows="5" required></textarea>
    
    <!-- Landing Page Fields -->
    <label>Event Card Background Image (URL)</label>
    <input type="url" name="background_link" placeholder="Optional: https://example.com/image.jpg">
    
    <div style="display:flex; align-items:center; gap: 10px; margin-bottom: 20px; background: #f6ffed; border:1px solid #b7eb8f; padding: 15px; border-radius: 8px;">
        <input type="checkbox" name="is_featured" value="1" style="width:auto; margin:0; transform: scale(1.5); cursor:pointer;" id="isFeaturedCheck">
        <label for="isFeaturedCheck" style="margin:0; cursor:pointer;">Feature as Main Hero Poster on College Landing Page?</label>
    </div>
    
    <div id="posterDiv" style="display:none; margin-bottom:20px;">
        <label>Main Hero Poster Image (URL)</label>
        <input type="url" name="poster_link" placeholder="Required if Featured: https://example.com/poster.jpg">
    </div>

    <script>
        document.getElementById('isFeaturedCheck').addEventListener('change', function() {
            document.getElementById('posterDiv').style.display = this.checked ? 'block' : 'none';
        });
    </script>
    
    <button type="submit" name="create_event">Create Event Request</button>
</form>
