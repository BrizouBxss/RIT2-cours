<?php
require_once 'config.php';

header('Content-Type: application/json');

if (!isset($_GET['id'])) {
    echo json_encode(['success' => false, 'message' => 'ID manquant']);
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
    echo json_encode(['success' => false, 'message' => 'Cours non trouvé']);
    exit;
}

// Incrémenter le compteur de vues
incrementView($courseId);

$filePath = UPLOAD_DIR . $foundCourse['file_name'];
$fileType = $foundCourse['type'];

// Préparer la réponse selon le type de fichier
$response = [
    'success' => true,
    'type' => $fileType,
    'title' => $foundCourse['title'],
    'url' => 'download.php?id=' . $courseId . '&preview=1'
];

// Pour les fichiers texte, lire le contenu
if ($fileType === 'Txt') {
    $content = file_get_contents($filePath);
    // Limiter la taille pour les gros fichiers
    if (strlen($content) > 100000) {
        $content = substr($content, 0, 100000) . "\n\n[... contenu tronqué ...]";
    }
    $response['content'] = $content;
}

// Pour les images, fournir l'URL directe
if ($fileType === 'Image') {
    $response['url'] = UPLOAD_DIR . $foundCourse['file_name'];
}


echo json_encode($response);
?>