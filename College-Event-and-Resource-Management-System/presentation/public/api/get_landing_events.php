<?php
header('Content-Type: application/json');
require_once '../../../data/db_connection.php';


// Fetch Featured Hero Posters (Main Landing Carousel)
$featured_sql = "SELECT EventName, Description, PosterLink FROM EVENT WHERE Status = 'Upcoming' AND IsFeatured = 1 AND PosterLink IS NOT NULL AND PosterLink != '' ORDER BY StartDate ASC LIMIT 5";
$f_res = mysqli_query($conn, $featured_sql);
$featured = [];
if ($f_res) {
    while ($row = mysqli_fetch_assoc($f_res)) {
        $featured[] = $row;
    }
}

// Fetch Upcoming Events (Cards Row)
$cards_sql = "SELECT EventName, EventType, StartDate, Description, BackgroundLink FROM EVENT WHERE Status = 'Upcoming' ORDER BY StartDate ASC LIMIT 8";
$c_res = mysqli_query($conn, $cards_sql);
$cards = [];
if ($c_res) {
    while ($row = mysqli_fetch_assoc($c_res)) {
        // Inject default fallback image if organizer didn't explicitly upload a background
        if (empty($row['BackgroundLink'])) {
            $row['BackgroundLink'] = 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=500&q=80';
        }
        $cards[] = $row;
    }
}

echo json_encode(['featured' => $featured, 'cards' => $cards]);
?>