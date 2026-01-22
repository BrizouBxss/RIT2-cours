<?php
require_once 'config.php';
?>
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>RIT2-Cours</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <link rel="stylesheet" href="style.css">
    <link rel="icon" type="image/x-icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>📚</text></svg>">
</head>
<body>
    <header>
        <div class="container">
            <div class="header-content">
                <div class="logo">
                    <i class="fas fa-graduation-cap"></i>
                    <div>
                        <h1>RIT2-Cours</h1>
                        <p class="tagline">RIT2 C'est la famille - Partagez ou accédez aux cours</p>
                    </div>
                </div>
                <div class="access-info">
                    <p><i class="fas fa-users"></i> Partage ouvert - <?php echo getTotalCourses(); ?> cours partagés</p>
                </div>
            </div>
        </div>
    </header>

    <div class="container">
        <button class="floating-upload-btn" id="mobileUploadBtn" title="Partager un cours">
            <i class="fas fa-plus"></i>
        </button>

        <div class="main-layout">
            <!-- Section upload -->
            <aside class="sidebar">
                <!-- Dans index.php, modifiez la section du formulaire upload -->
                <div class="upload-section">
                    <h3><i class="fas fa-cloud-upload-alt"></i> Partager un cours</h3>
                    <p class="section-description">c'est ici pour partager des cours. Vous pouvez aussi partager des fichiers que vous trouvez utile </p>
                    
                    <form id="uploadForm" class="upload-form" action="upload.php" method="POST" enctype="multipart/form-data">
                        <div class="form-group">
                            <label for="courseTitle"><i class="fas fa-heading"></i> Titre du cours*</label>
                            <input type="text" id="courseTitle" name="title" placeholder="Ex: Introduction à Python" required>
                        </div>
                        
                        <div class="form-group">
                            <label for="courseModule"><i class="fas fa-folder"></i> Module*</label>
                            <select id="courseModule" name="module" required>
                                <option value="">Sélectionnez un module</option>
                                <option value="Mathématiques">Mathématiques</option>
                                <option value="Web">Web</option>
                                <option value="Programmation">Programmation</option>
                                <option value="Réseaux">Réseaux</option>
                                <option value="Autres modules">Autres modules</option>
                                <option value="trouvez sur internet">trouvez sur internet</option>
                            </select>
                        </div>
                        
                        <div class="form-group">
                            <label for="courseDescription"><i class="fas fa-align-left"></i> Description</label>
                            <textarea id="courseDescription" name="description" placeholder="Brève description du contenu..." rows="3"></textarea>
                        </div>
                        
                        <!-- Type de fichier - caché, sera rempli automatiquement -->
                        <input type="hidden" id="fileType" name="file_type" value="">
                        
                        <div class="form-group">
                            <label for="fileUpload"><i class="fas fa-paperclip"></i> Fichier*</label>
                            <div class="file-upload-area" id="fileUploadArea">
                                <i class="fas fa-cloud-upload-alt"></i>
                                <p>Glissez-déposez ou <span class="browse-link">parcourir</span></p>
                                <input type="file" id="fileUpload" name="file" style="display: none;" 
                                    accept=".pdf,.doc,.docx,.txt,.ppt,.pptx,.jpg,.jpeg,.png,.gif" required>
                                <p class="file-info" id="fileInfo">Aucun fichier sélectionné</p>
                                <!-- Affichage du type détecté -->
                                <p class="file-type-detected" id="fileTypeDetected" style="display: none; margin-top: 10px; font-size: 0.9rem; color: #3498db;">
                                    <i class="fas fa-info-circle"></i> Type détecté : <span id="detectedType"></span>
                                </p>
                            </div>
                        </div>
                        
                        <div class="form-group">
                            <label for="uploaderName"><i class="fas fa-user"></i> Votre prénom (optionnel)</label>
                            <input type="text" id="uploaderName" name="uploader" placeholder="Ex: Tony-Darel">
                        </div>
                        
                        <button type="submit" class="submit-btn">
                            <i class="fas fa-share"></i> Partager le cours
                        </button>
                        
                        <div class="upload-note">
                            <p><i class="fas fa-info-circle"></i> Formats acceptés : PDF, Word, TXT, PPT, Images (max 10MB)</p>
                            <p><i class="fas fa-magic"></i> Le titre et le type de fichier sont détectés automatiquement</p>
                        </div>
                    </form>
                </div>
                
                <div class="stats-section">
                    <h4><i class="fas fa-chart-bar"></i> Statistiques</h4>
                    <div class="stats-grid">
                        <div class="stat-item">
                            <span class="stat-number"><?php echo getTotalCourses(); ?></span>
                            <span class="stat-label">Cours partagés</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-number"><?php echo getTodayUploads(); ?></span>
                            <span class="stat-label">Aujourd'hui</span>
                        </div>
                    </div>
                </div>
            </aside>

            <!-- Liste des cours -->
            <main class="main-content">
                <div class="content-header">
                    <div class="section-title">
                        <i class="fas fa-book-open"></i>
                        <h2>Cours disponible<span id="coursesCount">(<?php echo getTotalCourses(); ?>)</span></h2>
                    </div>
                    
                    <div class="controls">
                        <div class="search-container">
                            <div class="search-box">
                                <i class="fas fa-search"></i>
                                <input type="text" id="searchInput" placeholder="Rechercher un cours...">
                            </div>
                        </div>
                        
                        <div class="filter-controls">
                            <select id="moduleFilter">
                                <option value="all">Tous les modules</option>
                                <option value="Mathématiques">Mathématiques</option>
                                <option value="Web">Web</option>
                                <option value="Programmation">Programmation</option>
                                <option value="Réseaux">Réseaux</option>
                                <option value="Autres modules">Autres modules</option>
                                <option value="trouvez sur internet">trouvez sur internet</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div class="courses-grid" id="coursesContainer">
                    <?php 
                    $courses = getCourses();
                    if (empty($courses)): ?>
                        <div class="empty-state">
                            <i class="fas fa-search"></i>
                            <h3>Aucun cours trouvé</h3>
                            <p>Soyez le premier à partager un cours !</p>
                            <button class="empty-state-btn" id="firstUploadBtn">
                                <i class="fas fa-plus"></i> Partager un cours
                            </button>
                        </div>
                    <?php else: 
                        foreach ($courses as $course): 
                            $moduleClass = getModuleClass($course['module']);
                            $fileIcon = getFileIcon($course['type']);
                            $canPreview = in_array($course['type'], ['PDF', 'Image', 'Txt']);
                    ?>
                        <div class="course-card">
                            <div class="card-header">
                                <span class="course-module <?php echo $moduleClass; ?>"><?php echo $course['module']; ?></span>
                                <h3 class="course-title"><?php echo htmlspecialchars($course['title']); ?></h3>
                            </div>
                            <div class="card-body">
                                <div class="course-meta">
                                    <div class="course-type">
                                        <i class="<?php echo $fileIcon; ?>"></i>
                                        <span><?php echo $course['type']; ?> • <?php echo $course['file_size']; ?></span>
                                    </div>
                                    <div class="course-date">
                                        <i class="far fa-calendar-alt"></i>
                                        <span><?php echo formatDate($course['date']); ?></span>
                                    </div>
                                </div>
                                <div class="course-description">
                                    <?php echo htmlspecialchars($course['description']); ?>
                                </div>
                                <?php if (!empty($course['uploader']) && $course['uploader'] !== 'Anonyme'): ?>
                                <div class="uploader-info">
                                    <i class="fas fa-user-graduate"></i>
                                    <span>Partagé par <?php echo htmlspecialchars($course['uploader']); ?></span>
                                </div>
                                <?php endif; ?>
                                <div class="course-stats">
                                    <span><i class="fas fa-download"></i> <?php echo $course['downloads']; ?> téléchargements</span>
                                    <span><i class="fas fa-eye"></i> <?php echo $course['views']; ?> vues</span>
                                </div>
                            </div>
                            <div class="card-footer">
                                <div class="action-buttons">
                                    <?php if ($canPreview): ?>
                                    <a href="view.php?id=<?php echo $course['id']; ?>" class="preview-btn" target="_blank">
                                        <i class="fas fa-eye"></i> Voir
                                    </a>
                                    <?php endif; ?>
                                    <a href="download.php?id=<?php echo $course['id']; ?>" class="download-btn">
                                        <i class="fas fa-download"></i> Télécharger
                                    </a>
                                </div>
                            </div>
                        </div>
                    <?php endforeach; 
                    endif; ?>
                </div>
            </main>
        </div>
    </div>
    

    <!-- Modal de succès -->
    <?php if (isset($_GET['upload_success']) && $_GET['upload_success'] == 'true'): ?>
    <div class="modal" id="successModal" style="display: flex;">
        <div class="modal-content">
            <div class="modal-header">
                <h3><i class="fas fa-check-circle"></i> Cours partagé !</h3>
                <button class="close-modal">&times;</button>
            </div>
            <div class="modal-body">
                <p>Votre cours a été ajouté avec succès à la plateforme.</p>
                <p>Il est maintenant accessible à tous les élèves.</p>
            </div>
            <div class="modal-footer">
                <button class="btn-secondary close-modal">Fermer</button>
                <a href="index.php" class="btn-primary">Voir le cours</a>
            </div>
        </div>
    </div>
    <?php endif; ?>

    <footer>
        <div class="container">
            <div class="footer-content">
                <p><i class="fas fa-lightbulb"></i> RIT Family "Cours"</p>
            </div>
        </div>
    </footer>

    <script src="script.js"></script>
    <script src="uploadp.js"></script>
</body>
</html>