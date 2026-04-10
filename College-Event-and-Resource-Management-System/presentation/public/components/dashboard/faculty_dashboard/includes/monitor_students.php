<h2>Monitor Students</h2>
<p>Directory of all registered students inside the application.</p>
<?php
$students_sql = "SELECT s.*, u.created_at FROM STUDENT s JOIN users u ON s.UserID = u.id ORDER BY s.StudentID ASC";
$students_res = mysqli_query($conn, $students_sql);

if (mysqli_num_rows($students_res) > 0):
?>
<table>
    <tr><th>ID</th><th>Full Name</th><th>Email</th><th>Major</th><th>Year</th><th>Enrollment</th><th>Joined</th></tr>
    <?php while($row = mysqli_fetch_assoc($students_res)): ?>
        <tr>
            <td><?= $row['StudentID'] ?></td>
            <td><strong><?= htmlspecialchars($row['FirstName'] . " " . $row['LastName']) ?></strong></td>
            <td><?= htmlspecialchars($row['Email']) ?></td>
            <td><?= htmlspecialchars($row['Major'] ?? 'N/A') ?></td>
            <td><?= htmlspecialchars($row['Year'] ?? 'N/A') ?></td>
            <td><?= htmlspecialchars($row['EnrollmentStatus'] ?? 'Active') ?></td>
            <td><?= htmlspecialchars(date('M d, Y', strtotime($row['created_at']))) ?></td>
        </tr>
    <?php endwhile; ?>
</table>
<?php else: ?>
    <p>No students found.</p>
<?php endif; ?>
