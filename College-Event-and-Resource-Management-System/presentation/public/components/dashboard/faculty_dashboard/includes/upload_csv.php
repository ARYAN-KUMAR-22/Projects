<h2>Bulk Upload Data (CSV)</h2>
<p>Quickly populate the database tables by uploading CSV files.</p>

<?php
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_FILES['csv_file'])) {
    $upload_type = $_POST['upload_type'];
    $file = $_FILES['csv_file'];
    
    // Check if file is uploaded
    if ($file['error'] === UPLOAD_ERR_OK) {
        // Basic MIME type check
        $mime = mime_content_type($file['tmp_name']);
        $ext = pathinfo($file['name'], PATHINFO_EXTENSION);
        
        if ($ext === 'csv' || strpos($mime, 'text/') !== false || strpos($mime, 'csv') !== false || strpos($mime, 'excel') !== false) {
            
            $handle = fopen($file['tmp_name'], "r");
            $successCount = 0;
            $errorCount = 0;
            $rowNum = 0;
            
            // Begin Transaction
            mysqli_begin_transaction($conn);
            
            try {
                if ($upload_type === 'location') {
                    // EXPECTED LOCATION FORMAT: LocationName, Capacity, BuildingName, Address, LocationType
                    $sql = "INSERT INTO LOCATION (LocationName, Capacity, BuildingName, Address, LocationType) VALUES (?, ?, ?, ?, ?)";
                    $stmt = mysqli_prepare($conn, $sql);
                    
                    while (($data = fgetcsv($handle, 1000, ",")) !== FALSE) {
                        $rowNum++;
                        // Skip header row if expected
                        if ($rowNum == 1 && strtolower($data[0]) === 'locationname') continue;
                        
                        if (count($data) >= 5) {
                            $name = trim($data[0]);
                            $cap = intval(trim($data[1]));
                            $build = trim($data[2]);
                            $addr = trim($data[3]);
                            $type = trim($data[4]);
                            
                            mysqli_stmt_bind_param($stmt, "sisss", $name, $cap, $build, $addr, $type);
                            if (mysqli_stmt_execute($stmt)) {
                                $successCount++;
                            } else {
                                $errorCount++;
                            }
                        } else {
                            $errorCount++; // Invalid column count
                        }
                    }
                    
                } elseif ($upload_type === 'resource') {
                    // EXPECTED RESOURCE FORMAT: ResourceName, ResourceType, Model, SerialNumber, Status
                    // FKs (LocationID, DeptID) will be left NULL via bulk upload to prevent mapping mismatch
                    $sql = "INSERT INTO RESOURCE (ResourceName, ResourceType, Model, SerialNumber, Status, DeptID) VALUES (?, ?, ?, ?, ?, ?)";
                    $stmt = mysqli_prepare($conn, $sql);
                    
                    while (($data = fgetcsv($handle, 1000, ",")) !== FALSE) {
                        $rowNum++;
                        if ($rowNum == 1 && strtolower($data[0]) === 'resourcename') continue;
                        
                        if (count($data) >= 5) {
                            $r_name = trim($data[0]);
                            $r_type = trim($data[1]);
                            $r_model = trim($data[2]);
                            $r_serial = trim($data[3]);
                            $r_status = trim($data[4]);
                            
                            mysqli_stmt_bind_param($stmt, "sssssi", $r_name, $r_type, $r_model, $r_serial, $r_status, $faculty_dept_id);
                            if (mysqli_stmt_execute($stmt)) {
                                $successCount++;
                            } else {
                                $errorCount++;
                            }
                        } else {
                            $errorCount++;
                        }
                    }
                }
                
                fclose($handle);
                
                // Commit if there were no errors at all (strict mode) or just commit the successes.
                // Let's commit successes and report errors.
                mysqli_commit($conn);
                
                echo "<div style='padding: 15px; margin-bottom: 20px; border-radius: 8px; background: #e8f5e9; border: 1px solid #c8e6c9;'>";
                echo "<h3 style='color: green; margin-top: 0;'>Upload Complete!</h3>";
                echo "<strong>$successCount</strong> records successfully imported into the <strong>" . strtoupper($upload_type) . "</strong> table.<br>";
                if ($errorCount > 0) {
                    echo "<strong style='color: red;'>$errorCount</strong> records failed (due to formatting or constraints like duplicate serial numbers).";
                }
                echo "</div>";
                
            } catch (Exception $e) {
                mysqli_rollback($conn);
                echo "<div style='padding: 15px; margin-bottom: 20px; border-radius: 8px; background: #ffebee; border: 1px solid #ffcdd2; color: #c62828;'>";
                echo "<strong>Critical Error during import:</strong> " . $e->getMessage();
                echo "</div>";
            }
        } else {
            echo "<p style='color: red;'>Invalid file type! Please upload a valid .csv file.</p>";
        }
    } else {
        echo "<p style='color: red;'>File upload error: " . $file['error'] . "</p>";
    }
}
?>

<div style="display: flex; gap: 30px; flex-wrap: wrap;">
    
    <!-- Upload Venues -->
    <form action="?view=upload_csv" method="POST" enctype="multipart/form-data" style="flex: 1; min-width: 300px;">
        <h3 style="color: #1e3c72; margin-bottom: 10px;">Upload Venues (LOCATIONS)</h3>
        <p style="font-size: 13px; color: #666; margin-bottom: 15px;">
            <strong>CSV Format Required:</strong><br>
            <code>LocationName, Capacity, BuildingName, Address, LocationType</code><br>
            <em>Example:</em> Main Auditorium, 500, Block A, Center Campus, Auditorium
        </p>
        <input type="hidden" name="upload_type" value="location">
        
        <label>Select CSV File</label>
        <input type="file" name="csv_file" accept=".csv" required style="padding: 10px; border: 2px dashed #ccc; background: #fdfdfd;">
        
        <button type="submit" style="width: 100%; margin-top: 20px;">Import Locations</button>
    </form>

    <!-- Upload Resources -->
    <form action="?view=upload_csv" method="POST" enctype="multipart/form-data" style="flex: 1; min-width: 300px;">
        <h3 style="color: #1e3c72; margin-bottom: 10px;">Upload Inventory (RESOURCES)</h3>
        <p style="font-size: 13px; color: #666; margin-bottom: 15px;">
            <strong>CSV Format Required:</strong><br>
            <code>ResourceName, ResourceType, Model, SerialNumber, Status</code><br>
            <em>Example:</em> Sony Projector, Projector, VP-400X, SN99381A, Available
        </p>
        <input type="hidden" name="upload_type" value="resource">
        
        <label>Select CSV File</label>
        <input type="file" name="csv_file" accept=".csv" required style="padding: 10px; border: 2px dashed #ccc; background: #fdfdfd;">
        
        <button type="submit" style="width: 100%; margin-top: 20px;">Import Resources</button>
    </form>

</div>
