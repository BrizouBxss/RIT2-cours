<?php
// Configuration de base
define('MAX_FILE_SIZE', 50 * 1024 * 1024); // 10MB
define('UPLOAD_DIR', 'uploads/');
define('DATA_FILE', 'data/courses.json');

// Créer les dossiers si nécessaire
if (!file_exists(UPLOAD_DIR)) {
    mkdir(UPLOAD_DIR, 0777, true);
}
if (!file_exists('data')) {
    mkdir('data', 0777, true);
}

// Fonction pour obtenir tous les cours
function getCourses() {
    if (!file_exists(DATA_FILE)) {
        return [];
    }
    
    $data = file_get_contents(DATA_FILE);
    $courses = json_decode($data, true);
    
    if ($courses === null) {
        return [];
    }
    
    // Trier par date décroissante
    usort($courses, function($a, $b) {
        return strtotime($b['date']) - strtotime($a['date']);
    });
    
    return $courses;
}

// Fonction pour sauvegarder les cours
function saveCourses($courses) {
    file_put_contents(DATA_FILE, json_encode($courses, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
}

// Fonction pour obtenir le nombre total de cours
function getTotalCourses() {
    $courses = getCourses();
    return count($courses);
}

// Fonction pour formater les bytes
function formatBytes($bytes, $precision = 2) {
    $units = ['B', 'KB', 'MB', 'GB', 'TB'];
    
    $bytes = max($bytes, 0);
    $pow = floor(($bytes ? log($bytes) : 0) / log(1024));
    $pow = min($pow, count($units) - 1);
    
    $bytes /= pow(1024, $pow);
    
    return round($bytes, $precision) . ' ' . $units[$pow];
}

// Fonction pour formater la date
function formatDate($dateString) {
    $date = new DateTime($dateString);
    return $date->format('d/m/Y');
}

// Fonction pour obtenir la classe CSS d'un module
function getModuleClass($module) {
    $classes = [
        'Mathématiques' => 'module-math',
        'Web' => 'module-web',
        'Programmation' => 'module-programming',
        'Réseaux' => 'module-network',
        'Autres modules' => 'module-other'
    ];
    
    return $classes[$module] ?? 'module-other';
}

// Fonction pour obtenir l'icône d'un type de fichier
function getFileIcon($type) {
    $icons = [
        'PDF' => 'fas fa-file-pdf',
        'Document' => 'fas fa-file-word',
        'Txt' => 'fas fa-file-alt',
        'Présentation' => 'fas fa-file-powerpoint',
        'Image' => 'fas fa-file-image'
    ];
    
    return $icons[$type] ?? 'fas fa-file';
}

// Fonction pour incrémenter les téléchargements
function incrementDownload($courseId) {
    $courses = getCourses();
    
    foreach ($courses as &$course) {
        if ($course['id'] == $courseId) {
            $course['downloads'] = ($course['downloads'] ?? 0) + 1;
            break;
        }
    }
    
    saveCourses($courses);
}

// Fonction pour incrémenter les vues
function incrementView($courseId) {
    $courses = getCourses();
    
    foreach ($courses as &$course) {
        if ($course['id'] == $courseId) {
            $course['views'] = ($course['views'] ?? 0) + 1;
            break;
        }
    }
    
    saveCourses($courses);
}

// Fonction pour déterminer le type de fichier à partir de l'extension
function getFileTypeFromExtension($filename) {
    $ext = strtolower(pathinfo($filename, PATHINFO_EXTENSION));
    
    switch($ext) {
        case 'pdf':
            return 'PDF';
        case 'doc':
        case 'docx':
            return 'Document';
        case 'txt':
            return 'Txt';
        case 'ppt':
        case 'pptx':
            return 'Présentation';
        case 'jpg':
        case 'jpeg':
        case 'png':
        case 'gif':
            return 'Image';
        default:
            return 'Autre';
    }
}
// Fonction pour obtenir les uploads d'aujourd'hui
function getTodayUploads() {
    $courses = getCourses();
    $today = date('Y-m-d');
    $count = 0;
    
    foreach ($courses as $course) {
        if ($course['date'] == $today) {
            $count++;
        }
    }
    
    return $count;
}

// Initialiser la base de données si vide
?>