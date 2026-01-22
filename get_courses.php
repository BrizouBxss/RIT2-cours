<?php
require_once 'config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

try {
    $courses = getCourses();
    
    // Formater les données pour le JSON
    $formattedCourses = [];
    foreach ($courses as $course) {
        $formattedCourses[] = [
            'id' => $course['id'],
            'title' => $course['title'],
            'module' => $course['module'],
            'description' => $course['description'],
            'type' => $course['type'],
            'file_size' => $course['file_size'],
            'date' => formatDate($course['date']),
            'downloads' => $course['downloads'] ?? 0,
            'views' => $course['views'] ?? 0,
            'uploader' => $course['uploader'] ?? ''
        ];
    }
    
    echo json_encode([
        'success' => true,
        'courses' => $formattedCourses,
        'total' => count($formattedCourses),
        'timestamp' => date('Y-m-d H:i:s')
    ]);
    
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage(),
        'timestamp' => date('Y-m-d H:i:s')
    ]);
}
?>