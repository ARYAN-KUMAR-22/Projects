<h2>Monitor All Events</h2>
<p>Complete directory of all registered events in the ecosystem.</p>
<?php
$events_sql = "
    SELECT e.*, o.Name as OrganizerName 
    FROM EVENT e 
    JOIN ORGANIZER o ON e.OrganizerID = o.OrganizerID 
    ORDER BY e.StartDate DESC
";
$events_res = mysqli_query($conn, $events_sql);

if (mysqli_num_rows($events_res) > 0):
?>
<table>
    <tr><th>ID</th><th>Event Name</th><th>Organizer</th><th>Category</th><th>Dates</th><th>Expected Att.</th><th>Status</th></tr>
    <?php while($row = mysqli_fetch_assoc($events_res)): 
        $statusStr = $row['Status'];
        $statusColor = '#333';
        if ($statusStr === 'Pending Approval') $statusColor = 'orange';
        if ($statusStr === 'Upcoming' || $statusStr === 'Ongoing') $statusColor = 'green';
        if ($statusStr === 'Rejected' || $statusStr === 'Cancelled') $statusColor = 'red';
    ?>
        <tr>
            <td><?= $row['EventID'] ?></td>
            <td><strong><?= htmlspecialchars($row['EventName']) ?></strong></td>
            <td><?= htmlspecialchars($row['OrganizerName']) ?></td>
            <td><?= htmlspecialchars($row['EventType']) ?></td>
            <td><small><?= htmlspecialchars($row['StartDate']) ?> to <?= htmlspecialchars($row['EndDate']) ?></small></td>
            <td><?= htmlspecialchars($row['ExpectedAttendance']) ?></td>
            <td style="color: <?= $statusColor ?>; font-weight: bold;"><?= htmlspecialchars($statusStr) ?></td>
        </tr>
    <?php endwhile; ?>
</table>
<?php else: ?>
    <p>No events found.</p>
<?php endif; ?>
