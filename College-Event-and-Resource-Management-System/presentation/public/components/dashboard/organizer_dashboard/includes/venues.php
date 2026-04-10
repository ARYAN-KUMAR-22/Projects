<h2>Venue Directory</h2>
<p>Browse available campus locations and their maximum capacities before creating an event.</p>

<?php
// Fetch all locations
$loc_sql = "SELECT * FROM LOCATION ORDER BY BuildingName ASC, LocationName ASC";
$loc_res = mysqli_query($conn, $loc_sql);

if (mysqli_num_rows($loc_res) > 0):
?>
<table>
    <tr><th>ID</th><th>Location Name</th><th>Type</th><th>Building</th><th>Max Capacity</th><th>Address</th></tr>
    <?php while($row = mysqli_fetch_assoc($loc_res)): ?>
        <tr>
            <td><?= $row['LocationID'] ?></td>
            <td><strong><?= htmlspecialchars($row['LocationName']) ?></strong></td>
            <td><?= htmlspecialchars($row['LocationType'] ?? 'N/A') ?></td>
            <td><?= htmlspecialchars($row['BuildingName'] ?? 'N/A') ?></td>
            <td style="color: #007BFF; font-weight: bold;"><?= htmlspecialchars($row['Capacity'] ?? 'Unlimited') ?> <small>seats</small></td>
            <td><?= htmlspecialchars($row['Address'] ?? 'N/A') ?></td>
        </tr>
    <?php endwhile; ?>
</table>
<?php else: ?>
    <div style="padding: 20px; background: #fffbe6; border: 1px solid #ffe58f; border-radius: 5px; color: #faad14;">
        No locations found in the database. Please contact an administrator to populate campus venues!
    </div>
<?php endif; ?>
