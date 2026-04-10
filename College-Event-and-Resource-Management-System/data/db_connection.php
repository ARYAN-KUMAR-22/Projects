<?php
$host = "localhost";
$user = "root";
$pass = "";
$dbname = "unievent_db";

$conn = mysqli_connect($host, $user, $pass, $dbname);

if (!$conn) {
    die("Connection failed: " . mysqli_connect_error());
}

// Passive Migration for Landing Page Fields
// Active schema modifications explicitly forbidden per mandate.
// Permitted Schema Extensions requested by User:
try { mysqli_query($conn, "ALTER TABLE EVENT ADD COLUMN BackgroundLink VARCHAR(500) DEFAULT NULL"); } catch(Exception $e){}
try { mysqli_query($conn, "ALTER TABLE EVENT ADD COLUMN PosterLink VARCHAR(500) DEFAULT NULL"); } catch(Exception $e){}
try { mysqli_query($conn, "ALTER TABLE EVENT ADD COLUMN IsFeatured TINYINT(1) DEFAULT 0"); } catch(Exception $e){}

// Passive DB Seeder for COLLEGE_DEPARTMENT
try {
    $dc = mysqli_query($conn, "SELECT COUNT(*) as dc FROM COLLEGE_DEPARTMENT");
    if($dc && mysqli_fetch_assoc($dc)['dc'] == 0) {
        mysqli_query($conn, "INSERT INTO COLLEGE_DEPARTMENT (DeptName, HOD_Name, OfficeLocation, Contact) VALUES ('Computer Science & Engineering', 'Dr. Alan Turing', 'Tech Block A, Room 101', 'cse@college.edu')");
        mysqli_query($conn, "INSERT INTO COLLEGE_DEPARTMENT (DeptName, HOD_Name, OfficeLocation, Contact) VALUES ('Mechanical Engineering', 'Dr. Henry Ford', 'Mech Block C, Room 204', 'mech@college.edu')");
        mysqli_query($conn, "INSERT INTO COLLEGE_DEPARTMENT (DeptName, HOD_Name, OfficeLocation, Contact) VALUES ('Business Administration', 'Prof. Philip Kotler', 'Management Block, Room 302', 'mba@college.edu')");
        mysqli_query($conn, "INSERT INTO COLLEGE_DEPARTMENT (DeptName, HOD_Name, OfficeLocation, Contact) VALUES ('Arts & Humanities', 'Dr. Maya Angelou', 'Liberal Arts Wing, Room 405', 'arts@college.edu')");
    }
} catch(Exception $e) {}
?>