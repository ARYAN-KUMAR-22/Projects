<div class="navbar">
    <div class="logo"><h4><i>Welcome back, <?php echo htmlspecialchars($_SESSION['user_name'] ?? 'Student'); ?>!</i></h4></div>

    <div class="nav-actions">
        <div class="dropdown">
            <div class="icon">
                🔔<span class="badge">0</span>
            </div>
            <div class="dropdown-content">
                <a href="#">No new notifications</a>
            </div>
        </div>

        <div class="dropdown">
            <div class="icon">
                <h3><?php echo strtoupper(mb_substr($_SESSION['user_name'] ?? 'S', 0, 1)); ?></h3>
            </div>
            <div class="dropdown-content">
                <a href="?view=profile">My Profile</a>
                <a href="?view=my_registrations">My Registrations</a>
                <a href="../../../../../application/logout.php">Logout</a>
            </div>
        </div>
    </div>
</div>

<script>
    $(document).ready(function () {
        $(".icon").on("click", function (e) {
            e.stopPropagation();
            $(this).next(".dropdown-content").slideToggle(200);
            $(".dropdown-content").not($(this).next()).slideUp(200);
        });

        $(window).on("click", function () {
            $(".dropdown-content").slideUp(200);
        });

        $(".dropdown-content").on("click", function (e) {
            e.stopPropagation();
        });
    });
</script>
