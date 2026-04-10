<?php
$current_view = isset($_GET['view']) ? $_GET['view'] : 'home';
?>
<div class="menu">
    <h2>UniEvent</h2>
    <h3>Student Portal</h3>
    <br>
    <button onclick="window.location.href='?view=home'" <?php if($current_view == 'home') echo 'style="background-color: #555;"'; ?>>Dashboard Overview</button>
    <br>
    <button onclick="window.location.href='?view=my_registrations'" <?php if($current_view == 'my_registrations') echo 'style="background-color: #555;"'; ?>>My Registrations</button>
    <br>
    <button onclick="window.location.href='?view=profile'" <?php if($current_view == 'profile') echo 'style="background-color: #555;"'; ?>>My Profile</button>
</div>
