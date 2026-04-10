<h2>Manage Resources</h2>
<?php
// Handle form submission to add new resource
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['add_resource'])) {
    $r_name = trim($_POST['resource_name']);
    $r_type = trim($_POST['resource_type']);
    $r_model = trim($_POST['model']);
    $r_serial = trim($_POST['serial_number']);
    $r_status = trim($_POST['status']);

    $insert_sql = "INSERT INTO RESOURCE (ResourceName, ResourceType, Model, SerialNumber, Status, DeptID) VALUES (?, ?, ?, ?, ?, ?)";
    $i_stmt = mysqli_prepare($conn, $insert_sql);
    mysqli_stmt_bind_param($i_stmt, "sssssi", $r_name, $r_type, $r_model, $r_serial, $r_status, $faculty_dept_id);

    if (mysqli_stmt_execute($i_stmt)) {
        echo "<p style='color: green; font-weight: bold;'>Resource successfully added to inventory!</p>";
    } else {
        echo "<p style='color: red;'>Failed to add resource. Serial Number must be unique. Error: " . mysqli_error($conn) . "</p>";
    }
}

// Handle Status Update
if (isset($_GET['action']) && $_GET['action'] == 'update_status' && isset($_GET['id']) && isset($_GET['status'])) {
    $id = intval($_GET['id']);
    $status = $_GET['status']; // 'Available', 'Under Maintenance', etc.

    $upd_sql = "UPDATE RESOURCE SET Status = ? WHERE ResourceID = ?";
    $u_stmt = mysqli_prepare($conn, $upd_sql);
    mysqli_stmt_bind_param($u_stmt, "si", $status, $id);
    mysqli_stmt_execute($u_stmt);
    echo "<p style='color: green;'>Resource status updated to {$status}.</p>";
}

// Fetch All Resources
$res_sql = "SELECT * FROM RESOURCE ORDER BY ResourceID DESC";
$resources = mysqli_query($conn, $res_sql);
?>

<div
    style="background: #fff; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); margin-bottom: 20px;">
    <h3>Add New Resource</h3>
    <form action="?view=manage_resources" method="POST">
        <label>Name</label> <input type="text" name="resource_name" required>
        <label>Type</label> <input type="text" name="resource_type" placeholder="e.g. Auditorium, Projector, Lab"
            required>
        <label>Model</label> <input type="text" name="model" placeholder="Model Number/Name">
        <label>Serial Number (Must be Unique)</label> <input type="text" name="serial_number" required>
        <label>Status</label>
        <select name="status" required>
            <option value="Available">Available</option>
            <option value="Under Maintenance">Under Maintenance</option>
            <option value="Retired">Retired</option>
        </select>
        <button type="submit" name="add_resource">Add to Inventory</button>
    </form>
</div>

<h3>Current Inventory</h3>
<?php if (mysqli_num_rows($resources) > 0): ?>
    <table>
        <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Type</th>
            <th>Model</th>
            <th>Serial #</th>
            <th>Status</th>
            <th>Actions</th>
        </tr>
        <?php while ($row = mysqli_fetch_assoc($resources)): ?>
            <tr>
                <td><?= $row['ResourceID'] ?></td>
                <td><?= htmlspecialchars($row['ResourceName']) ?></td>
                <td><?= htmlspecialchars($row['ResourceType']) ?></td>
                <td><?= htmlspecialchars($row['Model']) ?></td>
                <td><?= htmlspecialchars($row['SerialNumber']) ?></td>
                <td><strong><?= htmlspecialchars($row['Status']) ?></strong></td>
                <td>
                    <?php if ($row['Status'] !== 'Available'): ?>
                        <a href="?view=manage_resources&action=update_status&id=<?= $row['ResourceID'] ?>&status=Available"
                            class="action-btn btn-approve">Set Available</a>
                    <?php endif; ?>
                    <?php if ($row['Status'] !== 'Under Maintenance'): ?>
                        <a href="?view=manage_resources&action=update_status&id=<?= $row['ResourceID'] ?>&status=Under Maintenance"
                            class="action-btn btn-reject" style="background-color:orange;">Set Maintenance</a>
                    <?php endif; ?>
                </td>
            </tr>
        <?php endwhile; ?>
    </table>
<?php else: ?>
    <p>No resources found in the database.</p>
<?php endif; ?>