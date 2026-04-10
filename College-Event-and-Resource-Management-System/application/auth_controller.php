<?php
session_start();
require_once '../data/user_model.php';

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $action = $_POST['action'] ?? '';

    if ($action == 'login') {
        $email = $_POST['email'];
        $pass = $_POST['password'];
        $role = $_POST['role'];

        $result = getUserByEmail($email);
        if ($user = mysqli_fetch_assoc($result)) {
            if (password_verify($pass, $user['password'])) {
                if (strtolower($role) === strtolower($user['role'])) {
                    $_SESSION['user_id'] = $user['id'];
                    $_SESSION['user_name'] = $user['fullname'];
                    $_SESSION['user_role'] = strtolower($user['role']);

                    // Role-Based Redirection
                    switch ($_SESSION['user_role']) {
                        case 'faculty':
                            header("Location: ../presentation/public/components/dashboard/faculty_dashboard/faculty_dashboard.php");
                            break;
                        case 'organizer':
                            header("Location: ../presentation/public/components/dashboard/organizer_dashboard/organizer_dashboard.php");
                            break;
                        default:
                            header("Location: ../presentation/public/components/dashboard/student_dashboard/user_dashboard.php");
                            break;
                    }
                    exit();
                }
                else {
                    header("Location: ../presentation/public/components/login.html?error=role_mismatch");
                    exit();
                }
            }
            else {
                header("Location: ../presentation/public/components/login.html?error=wrong_password");
                exit();
            }
        }
        else {
            header("Location: ../presentation/public/components/login.html?error=user_not_found");
            exit();
        }
    } // End of Login Action

    if ($action == 'register') {
        $role = $_POST['role'];
        $fullname = $_POST['fullname'];
        $email = $_POST['email'];
        $password = $_POST['password'];
        $dept_id = isset($_POST['dept_id']) && !empty($_POST['dept_id']) ? intval($_POST['dept_id']) : null;

        $status = createUser($role, $fullname, $email, $password, $dept_id);

        if ($status === true) {
            header("Location: ../presentation/public/components/login.html?reg=success");
            exit();
        }
        elseif ($status === "exists") {
            header("Location: ../presentation/public/components/register.html?error=exists");
            exit();
        }
        else {
            echo "Registration failed. Database Error: " . htmlspecialchars(is_string($status) ? $status : 'Unknown format');
        }
    } // End of Register Action
} // End of REQUEST_METHOD check
?>