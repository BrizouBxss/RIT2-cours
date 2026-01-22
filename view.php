<?php
require_once 'config.php';

if (!isset($_GET['id'])) {
    die('ID manquant');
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
    die('Fichier non trouvé');
}

// Incrémenter le compteur de vues
incrementView($courseId);

// Afficher le fichier dans le navigateur
$filePath = UPLOAD_DIR . $foundCourse['file_name'];
$fileName = $foundCourse['original_name'];
$fileType = $foundCourse['type'];

// Déterminer le Content-Type
switch($fileType) {
    case 'PDF':
        header('Content-Type: application/pdf');
        header('Content-Disposition: inline; filename="' . $fileName . '"');
        break;
        
    case 'Image':
        $ext = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));
        if ($ext == 'jpg' || $ext == 'jpeg') {
            header('Content-Type: image/jpeg');
        } elseif ($ext == 'png') {
            header('Content-Type: image/png');
        } elseif ($ext == 'gif') {
            header('Content-Type: image/gif');
        }
        header('Content-Disposition: inline; filename="' . $fileName . '"');
        break;
        
    case 'Txt':
        // Pour les fichiers texte, créer une page HTML
        $content = file_get_contents($filePath);
        ?>
        <!DOCTYPE html>
        <html lang="fr">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title><?php echo htmlspecialchars($foundCourse['title']); ?></title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    line-height: 1.6;
                    padding: 20px;
                    max-width: 800px;
                    margin: 0 auto;
                    background: #f5f5f5;
                }
                .container {
                    background: white;
                    padding: 30px;
                    border-radius: 10px;
                    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                }
                h1 {
                    color: #2c3e50;
                    border-bottom: 3px solid #3498db;
                    padding-bottom: 10px;
                }
                .file-info {
                    background: #f8f9fa;
                    padding: 15px;
                    border-radius: 5px;
                    margin: 20px 0;
                    font-size: 0.9em;
                    color: #666;
                }
                .content {
                    white-space: pre-wrap;
                    font-size: 16px;
                    line-height: 1.8;
                }
                .actions {
                    margin-top: 30px;
                    padding-top: 20px;
                    border-top: 1px solid #eee;
                    text-align: center;
                }
                .btn {
                    display: inline-block;
                    padding: 10px 20px;
                    background: #3498db;
                    color: white;
                    text-decoration: none;
                    border-radius: 5px;
                    margin: 0 5px;
                }
                .btn:hover {
                    background: #2980b9;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1><?php echo htmlspecialchars($foundCourse['title']); ?></h1>
                
                <div class="file-info">
                    <strong>Module:</strong> <?php echo htmlspecialchars($foundCourse['module']); ?> |
                    <strong>Type:</strong> <?php echo htmlspecialchars($foundCourse['type']); ?> |
                    <strong>Taille:</strong> <?php echo htmlspecialchars($foundCourse['file_size']); ?> |
                    <strong>Date:</strong> <?php echo formatDate($foundCourse['date']); ?>
                </div>
                
                <div class="content"><?php echo nl2br(htmlspecialchars($content)); ?></div>
                
                <div class="actions">
                    <a href="download.php?id=<?php echo $courseId; ?>" class="btn">Télécharger</a>
                    <a href="index.php" class="btn">Retour à l'accueil</a>
                    <button onclick="window.print()" class="btn">Imprimer</button>
                </div>
            </div>
        </body>
        </html>
        <?php
        exit;
        break;
        
    default:
        // Pour les autres types, forcer le téléchargement
        header('Content-Type: application/octet-stream');
        header('Content-Disposition: attachment; filename="' . $fileName . '"');
        break;
}

header('Content-Length: ' . filesize($filePath));
readfile($filePath);
exit;
?>