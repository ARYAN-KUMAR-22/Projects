<?php
$current_view = isset($_GET['view']) ? $_GET['view'] : 'home';
?>
<div class="menu">
    <h2>UniEvent</h2>
    <h3>Faculty Portal</h3>
    <br>
    <button onclick="window.location.href='?view=home'" <?php if($current_view == 'home') echo 'style="background-color: #555;"'; ?>>Dashboard Overview</button>
    <br>
    <button onclick="window.location.href='?view=approve_events'" <?php if($current_view == 'approve_events') echo 'style="background-color: #555;"'; ?>>Approve Events</button>
    <br>
    <button onclick="window.location.href='?view=approve_bookings'" <?php if($current_view == 'approve_bookings') echo 'style="background-color: #555;"'; ?>>Approve Bookings</button>
    <br>
    <button onclick="window.location.href='?view=manage_resources'" <?php if($current_view == 'manage_resources') echo 'style="background-color: #555;"'; ?>>Manage Resources</button>
    <br>
    <button onclick="window.location.href='?view=monitor_events'" <?php if($current_view == 'monitor_events') echo 'style="background-color: #555;"'; ?>>Monitor Events</button>
    <br>
    <button onclick="window.location.href='?view=monitor_students'" <?php if($current_view == 'monitor_students') echo 'style="background-color: #555;"'; ?>>Monitor Students</button>
    <br>
    <button onclick="window.location.href='?view=upload_csv'" <?php if($current_view == 'upload_csv') echo 'style="background-color: #555;"'; ?>>Upload CSV Data</button>
</div>
