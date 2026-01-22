<?php
require_once 'config.php';

if (!isset($_GET['id'])) {
    header('Location: index.php');
    exit;
}

$courseId = intval($_GET['id']);
$courses = getCourses();
$foundCourse = null;

foreach ($courses as $course) {
    if ($course['id'] == $courseId) {
        $foundCourse = $course;
        break;
    }
}

if (!$foundCourse || !file_exists(UPLOAD_DIR . $foundCourse['file_name'])) {
    header('Location: index.php?error=not_found');
    exit;
}

// Incrémenter le compteur de téléchargements
incrementDownload($courseId);

// Envoyer le fichier en téléchargement
$filePath = UPLOAD_DIR . $foundCourse['file_name'];
$fileName = $foundCourse['original_name'];

header('Content-Description: File Transfer');
header('Content-Type: application/octet-stream');
header('Content-Disposition: attachment; filename="' . $fileName . '"');
header('Content-Transfer-Encoding: binary');
header('Expires: 0');
header('Cache-Control: must-revalidate, post-check=0, pre-check=0');
header('Pragma: public');
header('Content-Length: ' . filesize($filePath));

readfile($filePath);
exit;
?>