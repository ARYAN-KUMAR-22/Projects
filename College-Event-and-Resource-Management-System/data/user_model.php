<?php
require_once 'db_connection.php';

function getUserByEmail($email)
{
    global $conn;
    $sql = "SELECT * FROM users WHERE email = ?";
    $stmt = mysqli_prepare($conn, $sql);
    mysqli_stmt_bind_param($stmt, "s", $email);
    mysqli_stmt_execute($stmt);
    return mysqli_stmt_get_result($stmt);
}

function createUser($role, $fullname, $email, $password, $dept_id = null)
{
    global $conn;

    // Check if user already exists
    $check_sql = "SELECT id FROM users WHERE email = ?";
    $check_stmt = mysqli_prepare($conn, $check_sql);
    mysqli_stmt_bind_param($check_stmt, "s", $email);
    mysqli_stmt_execute($check_stmt);
    mysqli_stmt_store_result($check_stmt);
    if (mysqli_stmt_num_rows($check_stmt) > 0) {
        return "exists";
    }

    mysqli_begin_transaction($conn);
    try {
        $hashed_pass = password_hash($password, PASSWORD_DEFAULT);
        $sql = "INSERT INTO users (role, fullname, email, password) VALUES (?, ?, ?, ?)";
        $stmt = mysqli_prepare($conn, $sql);
        mysqli_stmt_bind_param($stmt, "ssss", $role, $fullname, $email, $hashed_pass);

        if (!mysqli_stmt_execute($stmt)) {
            throw new Exception("Error inserting into users: " . mysqli_stmt_error($stmt));
        }

        $user_id = mysqli_insert_id($conn);

        // Split fullname into first and last name if needed
        $name_parts = explode(" ", $fullname, 2);
        $first_name = $name_parts[0];
        $last_name = isset($name_parts[1]) ? $name_parts[1] : '';

        // Registration form uses 'user' for student
        if (strtolower($role) === 'student' || strtolower($role) === 'user') {
            $sql_student = "INSERT INTO STUDENT (FirstName, LastName, Email, UserID) VALUES (?, ?, ?, ?)";
            $stmt_student = mysqli_prepare($conn, $sql_student);
            mysqli_stmt_bind_param($stmt_student, "sssi", $first_name, $last_name, $email, $user_id);
            if (!mysqli_stmt_execute($stmt_student)) {
                throw new Exception("Error inserting into STUDENT: " . mysqli_stmt_error($stmt_student));
            }
        } elseif (strtolower($role) === 'faculty' || strtolower($role) === 'staff') {
            // Strictly adhering to schema: Faculty is a STAFF bridged to a DeptID, not an active owner of the global Department row
            $sql_staff = "INSERT INTO STAFF (FirstName, LastName, Email, DeptID, UserID) VALUES (?, ?, ?, ?, ?)";
            $stmt_staff = mysqli_prepare($conn, $sql_staff);
            mysqli_stmt_bind_param($stmt_staff, "sssii", $first_name, $last_name, $email, $dept_id, $user_id);
            if (!mysqli_stmt_execute($stmt_staff)) {
                throw new Exception("Error inserting into STAFF: " . mysqli_stmt_error($stmt_staff));
            }
        } elseif (strtolower($role) === 'organizer') {
            $sql_org = "INSERT INTO ORGANIZER (Name, ContactEmail, UserID) VALUES (?, ?, ?)";
            $stmt_org = mysqli_prepare($conn, $sql_org);
            mysqli_stmt_bind_param($stmt_org, "ssi", $fullname, $email, $user_id);
            if (!mysqli_stmt_execute($stmt_org)) {
                throw new Exception("Error inserting into ORGANIZER: " . mysqli_stmt_error($stmt_org));
            }
        } else {
            throw new Exception("Invalid role specified.");
        }

        mysqli_commit($conn);
        return true;
    } catch (Exception $e) {
        mysqli_rollback($conn);
        return $e->getMessage();
    }
}
?>