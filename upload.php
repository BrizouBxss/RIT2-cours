<?php
// Démarrer la session
session_start();

require_once 'config.php';

// Définir le type de contenu JSON si c'est une requête AJAX
$isAjax = !empty($_SERVER['HTTP_X_REQUESTED_WITH']) && 
          strtolower($_SERVER['HTTP_X_REQUESTED_WITH']) == 'xmlhttprequest';

// Vérifier si c'est une requête POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    if ($isAjax) {
        header('Content-Type: application/json');
        echo json_encode(['success' => false, 'error' => 'Méthode non autorisée']);
        exit;
    }
    header('Location: index.php');
    exit;
}

// Vérifier les données
$title = trim($_POST['title'] ?? '');
$module = trim($_POST['module'] ?? '');
$description = trim($_POST['description'] ?? '');
$fileType = trim($_POST['file_type'] ?? '');
$uploader = trim($_POST['uploader'] ?? '');

// Validation
$errors = [];

if (empty($title)) {
    $errors[] = "Le titre est obligatoire";
}

if (empty($module)) {
    $errors[] = "Le module est obligatoire";
}

if (empty($fileType)) {
    $errors[] = "Le type de fichier est obligatoire";
}

if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
    $errors[] = "Veuillez sélectionner un fichier valide";
}

// Vérifier le fichier
if (isset($_FILES['file'])) {
    $file = $_FILES['file'];
    
    // Vérifier la taille
    if ($file['size'] > MAX_FILE_SIZE) {
        $errors[] = "Le fichier est trop volumineux (max 10MB)";
    }
    
    // Vérifier l'extension
    $allowedExtensions = ['pdf', 'doc', 'docx', 'txt', 'ppt', 'pptx', 'jpg', 'jpeg', 'png', 'gif'];
    $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    
    if (!in_array($ext, $allowedExtensions)) {
        $errors[] = "Type de fichier non autorisé";
    }
}

// S'il y a des erreurs
if (!empty($errors)) {
    if ($isAjax) {
        header('Content-Type: application/json');
        echo json_encode(['success' => false, 'error' => implode(', ', $errors)]);
        exit;
    }
    $_SESSION['upload_errors'] = $errors;
    $_SESSION['form_data'] = $_POST;
    header('Location: index.php?upload_error=true');
    exit;
}

// Traitement du fichier
$file = $_FILES['file'];
$originalName = basename($file['name']);
$fileExt = strtolower(pathinfo($originalName, PATHINFO_EXTENSION));

// Générer un nom de fichier unique
$uniqueName = uniqid() . '_' . time() . '.' . $fileExt;
$destination = UPLOAD_DIR . $uniqueName;

// Déplacer le fichier
if (!move_uploaded_file($file['tmp_name'], $destination)) {
    if ($isAjax) {
        header('Content-Type: application/json');
        echo json_encode(['success' => false, 'error' => "Erreur lors de l'upload du fichier"]);
        exit;
    }
    $_SESSION['upload_errors'] = ["Erreur lors de l'upload du fichier"];
    header('Location: index.php?upload_error=true');
    exit;
}

// Nettoyer les fichiers texte (corriger l'encodage)
if (in_array($fileExt, ['txt'])) {
    $content = file_get_contents($destination);
    
    // Remplacer le caractère problématique  par •
    $content = str_replace("\xEE\x80\x8A", "•", $content);
    
    // Autres corrections courantes
    $replacements = [
        "\x96" => "-",
        "\x97" => "-",
        "\x85" => "...",
        "\x91" => "'",
        "\x92" => "'",
        "\x93" => '"',
        "\x94" => '"',
        "â€™" => "'",
        "â€œ" => '"',
        "â€" => '"',
        "Ã©" => "é",
        "è" => "è",
        "ê" => "ê",
        "ç" => "ç",
    ];
    
    foreach ($replacements as $bad => $good) {
        $content = str_replace($bad, $good, $content);
    }
    
    file_put_contents($destination, $content);
}

// Obtenir la taille du fichier
$fileSize = filesize($destination);
$fileSizeFormatted = formatBytes($fileSize);

// Lire les cours existants
$courses = getCourses();

// Générer un nouvel ID
$newId = 1;
if (!empty($courses)) {
    $ids = array_column($courses, 'id');
    $newId = max($ids) + 1;
}

// Déterminer le type de fichier
$detectedType = getFileTypeFromExtension($originalName);
$finalType = empty($fileType) ? $detectedType : $fileType;

// Créer le nouveau cours
$newCourse = [
    'id' => $newId,
    'title' => $title,
    'module' => $module,
    'description' => empty($description) ? "Description non fournie" : $description,
    'type' => $finalType,
    'file_size' => $fileSizeFormatted,
    'file_name' => $uniqueName,
    'original_name' => $originalName,
    'uploader' => empty($uploader) ? "Anonyme" : $uploader,
    'date' => date('Y-m-d'),
    'downloads' => 0,
    'views' => 0
];

// Ajouter au début du tableau
array_unshift($courses, $newCourse);

// Sauvegarder
saveCourses($courses);

// Réponse selon le type de requête
if ($isAjax) {
    header('Content-Type: application/json');
    echo json_encode([
        'success' => true,
        'message' => 'Cours ajouté avec succès',
        'course_id' => $newId
    ]);
} else {
    header('Location: index.php?upload_success=true');
}
exit;
?>