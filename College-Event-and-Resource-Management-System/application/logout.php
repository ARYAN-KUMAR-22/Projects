<?php
session_start();
session_unset();
session_destroy();
header("Location: ../presentation/public/components/login.html");
exit();
?>