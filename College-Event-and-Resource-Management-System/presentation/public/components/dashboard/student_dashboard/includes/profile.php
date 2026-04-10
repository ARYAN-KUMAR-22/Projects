<h2>My Profile</h2>
<p>Update your academic details and personal information.</p>

<?php
$user_id = $_SESSION['user_id'];

// Handle Profile Update Submissions
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['update_profile'])) {
    $first_name = trim($_POST['first_name']);
    $last_name = trim($_POST['last_name']);
    $major = trim($_POST['major']);
    $year = intval($_POST['year']);
    
    // Update users table for potential session name
    $u_sql = "UPDATE users SET fullname = ? WHERE id = ?";
    $u_stmt = mysqli_prepare($conn, $u_sql);
    $full_name = $first_name . " " . $last_name;
    mysqli_stmt_bind_param($u_stmt, "si", $full_name, $user_id);
    mysqli_stmt_execute($u_stmt);
    
    // Update STUDENT table
    $s_upd = "UPDATE STUDENT SET FirstName = ?, LastName = ?, Major = ?, Year = ? WHERE UserID = ?";
    $s_stmt = mysqli_prepare($conn, $s_upd);
    mysqli_stmt_bind_param($s_stmt, "sssii", $first_name, $last_name, $major, $year, $user_id);
    
    if (mysqli_stmt_execute($s_stmt)) {
        $_SESSION['user_name'] = $full_name; // Update cached session name
        echo "<p style='color: green; font-weight: bold;'>Profile updated successfully!</p>";
    } else {
        echo "<p style='color: red;'>Failed to update profile.</p>";
    }
}

// Fetch Current Student Data
$s_fetch = "SELECT * FROM STUDENT WHERE UserID = ?";
$fs_stmt = mysqli_prepare($conn, $s_fetch);
mysqli_stmt_bind_param($fs_stmt, "i", $user_id);
mysqli_stmt_execute($fs_stmt);
$student_data = mysqli_fetch_assoc(mysqli_stmt_get_result($fs_stmt));

if ($student_data):
?>

<form action="?view=profile" method="POST">
    <label>First Name</label>
    <input type="text" name="first_name" value="<?= htmlspecialchars($student_data['FirstName']) ?>" required>
    
    <label>Last Name</label>
    <input type="text" name="last_name" value="<?= htmlspecialchars($student_data['LastName']) ?>" required>
    
    <label>Email Address</label>
    <!-- Disabled because email is strict in users table -->
    <input type="email" value="<?= htmlspecialchars($student_data['Email']) ?>" disabled style="background:#e9ecef !important; cursor:not-allowed;">
    
    <div style="display:flex; gap:20px;">
        <div style="flex:1;">
            <label>Academic Major (Course)</label>
            <input type="text" name="major" value="<?= htmlspecialchars($student_data['Major'] ?? '') ?>" placeholder="e.g. B.Tech CSE">
        </div>
        <div style="flex:1;">
            <label>Current Year</label>
            <input type="number" name="year" value="<?= htmlspecialchars($student_data['Year'] ?? 1) ?>" min="1" max="6">
        </div>
    </div>
    
    <label>Enrollment Status</label>
    <!-- Usually set by Admin -->
    <input type="text" value="<?= htmlspecialchars($student_data['EnrollmentStatus'] ?? 'Active') ?>" disabled style="background:#e9ecef !important; cursor:not-allowed;">
    
    <button type="submit" name="update_profile">Save Changes</button>
</form>

<?php else: ?>
    <p style="color:red;">Error: Student profile not found in database.</p>
<?php endif; ?>
