<?php
require_once '../../../data/db_connection.php';
$dept_sql = "SELECT DeptID, DeptName FROM COLLEGE_DEPARTMENT ORDER BY DeptName ASC";
$dept_res = mysqli_query($conn, $dept_sql);
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Register | UniEvent</title>
    <link rel="stylesheet" href="login.css">
</head>
<body>
    <div class="auth-card">
        <div class="auth-header">
            <h2>Create Account</h2>
            <p>Join the college event ecosystem</p>
        </div>

        <!-- Displays the specific SQL feedback if registration fails -->
        <?php if(isset($_GET['error'])): ?>
            <p style="color:red; font-size:13px; text-align:center; margin-bottom:15px;">
                Error: <?= htmlspecialchars($_GET['error']) ?>
            </p>
        <?php endif; ?>

        <form action="../../../application/auth_controller.php" method="POST">
            <input type="hidden" name="action" value="register">
            
            <div class="input-group">
                <label>Joining As</label>
                <select name="role" id="roleSelect" required>
                    <option value="student">Student</option>
                    <option value="organizer">Organizer</option>
                    <option value="faculty">Faculty</option>
                </select>
            </div>

            <!-- Dynamic Department Selector (For Faculty) -->
            <div class="input-group" id="deptGroup" style="display:none; background:#f6ffed; padding:10px; border-radius:5px; border:1px solid #b7eb8f;">
                <label>Select Your Academic Department</label>
                <select name="dept_id" id="deptSelect" style="margin-bottom:0;">
                    <option value="">-- Choose Department --</option>
                    <?php if($dept_res) { while($d = mysqli_fetch_assoc($dept_res)): ?>
                        <option value="<?= $d['DeptID'] ?>"><?= htmlspecialchars($d['DeptName']) ?></option>
                    <?php endwhile; } ?>
                </select>
            </div>

            <div class="input-group">
                <label>Full Name</label>
                <input type="text" name="fullname" placeholder="e.g. John Doe" required>
            </div>

            <div class="input-group">
                <label>College Email</label>
                <input type="email" name="email" placeholder="name@college.edu" required>
            </div>

            <div class="input-group">
                <label>Password</label>
                <input type="password" name="password" placeholder="Create password" required>
            </div>

            <div class="input-group">
                <label>Confirm Password</label>
                <input type="password" name="confirm_password" placeholder="Repeat password" required>
            </div>

            <button type="submit" class="btn-auth">Register Now</button>
        </form>

        <div class="auth-footer">
            Already a member? <a href="login.html">Login here</a>
        </div>
    </div>
    
    <script>
        document.getElementById('roleSelect').addEventListener('change', function() {
            var dg = document.getElementById('deptGroup');
            var ds = document.getElementById('deptSelect');
            if(this.value === 'faculty') {
                dg.style.display = 'block';
                ds.required = true;
            } else {
                dg.style.display = 'none';
                ds.required = false;
                ds.value = '';
            }
        });
    </script>
</body>
</html>
