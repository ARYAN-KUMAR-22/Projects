<?php
$current_view = isset($_GET['view']) ? $_GET['view'] : 'home';
?>
<div class="menu">
    <h2>UniEvent</h2>
    <h3>Organizer Portal</h3>
    <br>
    <button onclick="window.location.href='?view=home'" <?php if($current_view == 'home') echo 'style="background-color: #555;"'; ?>>Dashboard</button>
    <br>
    <button onclick="window.location.href='?view=create_event'" <?php if($current_view == 'create_event') echo 'style="background-color: #555;"'; ?>>Create Event</button>
    <br>
    <button onclick="window.location.href='?view=manage_events'" <?php if($current_view == 'manage_events') echo 'style="background-color: #555;"'; ?>>Manage Events</button>
    <br>
    <button onclick="window.location.href='?view=participants'" <?php if($current_view == 'participants') echo 'style="background-color: #555;"'; ?>>Participants</button>
    <br>
    <button onclick="window.location.href='?view=venues'" <?php if($current_view == 'venues') echo 'style="background-color: #555;"'; ?>>View Venues</button>
    <br>
    <button onclick="window.location.href='?view=book_resource'" <?php if($current_view == 'book_resource') echo 'style="background-color: #555;"'; ?>>Book Resource</button>
    <br>
    <button onclick="window.location.href='?view=my_bookings'" <?php if($current_view == 'my_bookings') echo 'style="background-color: #555;"'; ?>>My Bookings</button>
</div>
