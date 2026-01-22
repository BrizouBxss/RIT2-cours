// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    // Variables globales
    let autoRefreshInterval = null;
    let coursesData = [];
    
    // Gestion de l'upload
    const uploadForm = document.getElementById('uploadForm');
    const fileUploadArea = document.getElementById('fileUploadArea');
    const fileUploadInput = document.getElementById('fileUpload');
    const fileInfo = document.getElementById('fileInfo');
    const browseLink = document.querySelector('.browse-link');
    
    if (fileUploadArea) {
        fileUploadArea.addEventListener('click', () => fileUploadInput.click());
        browseLink.addEventListener('click', (e) => {
            e.stopPropagation();
            fileUploadInput.click();
        });
        
        fileUploadInput.addEventListener('change', function() {
            if (this.files.length > 0) {
                fileInfo.textContent = this.files[0].name;
                fileUploadArea.style.borderColor = '#27ae60';
                fileUploadArea.style.backgroundColor = 'rgba(39, 174, 96, 0.05)';
            }
        });
        
        // Drag & drop
        ['dragover', 'dragleave', 'drop'].forEach(eventName => {
            fileUploadArea.addEventListener(eventName, preventDefaults, false);
        });
        // Détection automatique du titre et du type de fichier
        fileUploadInput.addEventListener('change', function() {
            if (this.files.length > 0) {
                const file = this.files[0];
                fileInfo.textContent = file.name;
                fileUploadArea.style.borderColor = '#27ae60';
                fileUploadArea.style.backgroundColor = 'rgba(39, 174, 96, 0.05)';
                
                // 1. Détecter et remplir le titre automatiquement
                autoDetectTitle(file.name);
                
                // 2. Détecter et remplir le type de fichier
                autoDetectFileType(file.name, file.type);
            }
        });

        // Gestion du drop pour la détection automatique
        fileUploadArea.addEventListener('drop', function(e) {
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                fileUploadInput.files = files;
                const file = files[0];
                fileInfo.textContent = file.name;
                this.style.borderColor = '#27ae60';
                this.style.backgroundColor = 'rgba(39, 174, 96, 0.05)';
                
                // Détection automatique
                autoDetectTitle(file.name);
                autoDetectFileType(file.name, file.type);
            }
        });

        // Fonction pour détecter le titre automatiquement
        function autoDetectTitle(filename) {
            const titleInput = document.getElementById('courseTitle');
            if (!titleInput) return;
            
            // Si le titre est déjà rempli, ne pas le modifier
            if (titleInput.value.trim() !== '') {
                return;
            }
            
            // Nettoyer le nom de fichier pour en faire un titre
            let title = filename
                .replace(/\.[^/.]+$/, '') // Supprimer l'extension
                .replace(/[_-]/g, ' ') // Remplacer _ et - par des espaces
                .replace(/\s+/g, ' ') // Supprimer les espaces multiples
                .trim();
            
            // Capitaliser la première lettre de chaque mot
            title = title.replace(/\b\w/g, char => char.toUpperCase());
            
            // Suggestions basées sur l'extension
            const extension = filename.split('.').pop().toLowerCase();
            const extensionTitles = {
                'pdf': 'Document PDF',
                'doc': 'Document Word',
                'docx': 'Document Word',
                'txt': 'Document texte',
                'ppt': 'Présentation',
                'pptx': 'Présentation',
                'jpg': 'Image',
                'jpeg': 'Image',
                'png': 'Image',
                'gif': 'Image'
            };
            
            if (extensionTitles[extension] && title.toLowerCase().includes(extension)) {
                title = extensionTitles[extension];
            }
            
            // Mettre à jour le champ titre
            titleInput.value = title;
            
            // Focus sur la description pour faciliter la saisie
            const descriptionInput = document.getElementById('courseDescription');
            if (descriptionInput) {
                setTimeout(() => {
                    descriptionInput.focus();
                }, 100);
            }
        }

        // Fonction pour détecter le type de fichier
        function autoDetectFileType(filename, mimeType) {
            const fileTypeInput = document.getElementById('fileType');
            const typeDetectedElement = document.getElementById('fileTypeDetected');
            const detectedTypeSpan = document.getElementById('detectedType');
            
            if (!fileTypeInput || !typeDetectedElement || !detectedTypeSpan) return;
            
            const extension = filename.split('.').pop().toLowerCase();
            
            // Mapping des extensions vers les types de l'interface
            const extensionMap = {
                'pdf': 'PDF',
                'doc': 'Document',
                'docx': 'Document',
                'txt': 'Txt',
                'ppt': 'Présentation',
                'pptx': 'Présentation',
                'jpg': 'Image',
                'jpeg': 'Image',
                'png': 'Image',
                'gif': 'Image'
            };
            
            // Mapping des MIME types vers les types de l'interface
            const mimeTypeMap = {
                'application/pdf': 'PDF',
                'application/msword': 'Document',
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'Document',
                'text/plain': 'Txt',
                'application/vnd.ms-powerpoint': 'Présentation',
                'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'Présentation',
                'image/jpeg': 'Image',
                'image/png': 'Image',
                'image/gif': 'Image'
            };
            
            let detectedType = 'Autre';
            
            // Essayer d'abord par extension
            if (extensionMap[extension]) {
                detectedType = extensionMap[extension];
            }
            // Sinon essayer par MIME type
            else if (mimeType && mimeTypeMap[mimeType]) {
                detectedType = mimeTypeMap[mimeType];
            }
            
            // Mettre à jour le champ caché
            fileTypeInput.value = detectedType;
            
            // Afficher le type détecté
            detectedTypeSpan.textContent = detectedType;
            typeDetectedElement.style.display = 'block';
            
            // Changer l'icône selon le type
            const uploadIcon = fileUploadArea.querySelector('.fa-cloud-upload-alt');
            if (uploadIcon) {
                const iconMap = {
                    'PDF': 'fa-file-pdf',
                    'Document': 'fa-file-word',
                    'Txt': 'fa-file-alt',
                    'Présentation': 'fa-file-powerpoint',
                    'Image': 'fa-file-image'
                };
                
                if (iconMap[detectedType]) {
                    uploadIcon.className = `fas ${iconMap[detectedType]}`;
                }
            }
            
            // Mettre à jour la couleur selon le type
            const colorMap = {
                'PDF': '#e74c3c',
                'Document': '#3498db',
                'Txt': '#2ecc71',
                'Présentation': '#e67e22',
                'Image': '#9b59b6',
                'Autre': '#95a5a6'
            };
            
            if (colorMap[detectedType]) {
                fileUploadArea.style.borderColor = colorMap[detectedType];
                fileUploadArea.style.backgroundColor = `${colorMap[detectedType]}10`;
            }
        }

        // Fonction pour extraire les mots-clés du nom de fichier
        function extractKeywords(filename) {
            const nameWithoutExt = filename.replace(/\.[^/.]+$/, '');
            const words = nameWithoutExt.split(/[_\-\s]+/);
            
            // Mots à ignorer
            const stopWords = ['cours', 'td', 'tp', 'exo', 'exercice', 'de', 'la', 'le', 'les', 'du', 'des', 'et', 'ou', 'à'];
            
            return words
                .filter(word => word.length > 2 && !stopWords.includes(word.toLowerCase()))
                .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase());
        }

        // Suggestion de description basée sur le fichier
        function suggestDescription(filename, fileType) {
            const keywords = extractKeywords(filename);
            const typeDescriptions = {
                'PDF': 'Document PDF',
                'Document': 'Document texte',
                'Txt': 'Document texte',
                'Présentation': 'Présentation',
                'Image': 'Image'
            };
            
            let description = typeDescriptions[fileType] || 'Fichier partagé';
            
            if (keywords.length > 0) {
                description += ' sur ' + keywords.join(', ');
            }
            
            return description + '.';
        }

        // Suggestion de module basée sur les mots-clés
        function suggestModule(filename) {
            const keywords = extractKeywords(filename);
            const keyword = keywords[0] || '';
            
            const moduleSuggestions = {
                'math': 'Mathématiques',
                'algebre': 'Mathématiques',
                'calcul': 'Mathématiques',
                'html': 'Web',
                'css': 'Web',
                'web': 'Web',
                'python': 'Programmation',
                'java': 'Programmation',
                'programmation': 'Programmation',
                'reseau': 'Réseaux',
                'network': 'Réseaux'
            };
            
            const lowerKeyword = keyword.toLowerCase();
            for (const [key, module] of Object.entries(moduleSuggestions)) {
                if (lowerKeyword.includes(key)) {
                    return module;
                }
            }
            
            return '';
        }
        
        function preventDefaults(e) {
            e.preventDefault();
            e.stopPropagation();
        }
        
        fileUploadArea.addEventListener('dragover', function() {
            this.style.borderColor = '#3498db';
            this.style.backgroundColor = 'rgba(52, 152, 219, 0.1)';
        });
        
        fileUploadArea.addEventListener('dragleave', function() {
            this.style.borderColor = '#ddd';
            this.style.backgroundColor = '#fafafa';
        });
        
        fileUploadArea.addEventListener('drop', function(e) {
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                fileUploadInput.files = files;
                fileInfo.textContent = files[0].name;
                this.style.borderColor = '#27ae60';
                this.style.backgroundColor = 'rgba(39, 174, 96, 0.05)';
            }
        });
    }
    
    // Gestion de la modal
    const closeModalButtons = document.querySelectorAll('.close-modal, .btn-secondary');
    const successModal = document.getElementById('successModal');
    
    closeModalButtons.forEach(button => {
        button.addEventListener('click', function() {
            if (successModal) {
                successModal.style.display = 'none';
            }
        });
    });
    
    if (successModal) {
        successModal.addEventListener('click', function(e) {
            if (e.target === successModal) {
                successModal.style.display = 'none';
            }
        });
    }
    
    // Actualisation automatique
    function setupAutoRefresh() {
        // Charger les cours au démarrage
        loadCourses();
        
        // Mettre à jour toutes les 30 secondes
        autoRefreshInterval = setInterval(loadCourses, 30000);
    }
    
    // Charger les cours depuis le serveur
    async function loadCourses() {
        try {
            const response = await fetch('get_courses.php');
            if (!response.ok) throw new Error('Erreur réseau');
            
            const data = await response.json();
            if (data.success) {
                coursesData = data.courses;
                updateCoursesDisplay();
                updateCourseCount();
                updateStats();
            }
        } catch (error) {
            console.error('Erreur lors du chargement des cours:', error);
            // Si l'API échoue, utiliser les cours déjà affichés
            extractCoursesFromDOM();
        }
    }
    
    // Extraire les cours du DOM (fallback)
    function extractCoursesFromDOM() {
        const courseElements = document.querySelectorAll('.course-card');
        coursesData = [];
        
        courseElements.forEach(card => {
            const course = {
                id: parseInt(card.dataset.id || '0'),
                title: card.querySelector('.course-title')?.textContent || '',
                module: card.querySelector('.course-module')?.textContent || '',
                description: card.querySelector('.course-description')?.textContent || '',
                type: card.querySelector('.course-type span')?.textContent?.split('•')[0]?.trim() || '',
                file_size: card.querySelector('.course-type span')?.textContent?.split('•')[1]?.trim() || '',
                date: card.querySelector('.course-date span')?.textContent || '',
                downloads: parseInt(card.querySelector('.course-stats span:nth-child(1)')?.textContent?.replace(/\D/g, '') || '0'),
                views: parseInt(card.querySelector('.course-stats span:nth-child(2)')?.textContent?.replace(/\D/g, '') || '0'),
                uploader: card.querySelector('.uploader-info span')?.textContent?.replace('Partagé par ', '') || ''
            };
            coursesData.push(course);
        });
    }
    
    // Mettre à jour l'affichage des cours
    function updateCoursesDisplay() {
        const container = document.getElementById('coursesContainer');
        if (!container) return;
        
        const searchTerm = document.getElementById('searchInput')?.value.toLowerCase() || '';
        const selectedModule = document.getElementById('moduleFilter')?.value || 'all';
        
        // Filtrer les cours
        const filteredCourses = coursesData.filter(course => {
            const matchesSearch = !searchTerm || 
                course.title.toLowerCase().includes(searchTerm) || 
                course.description.toLowerCase().includes(searchTerm);
            
            const matchesModule = selectedModule === 'all' || course.module === selectedModule;
            
            return matchesSearch && matchesModule;
        });
        
        // Vider le conteneur
        container.innerHTML = '';
        
        if (filteredCourses.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-search"></i>
                    <h3>Aucun cours trouvé</h3>
                    <p>Aucun cours ne correspond à vos critères de recherche.</p>
                    <button class="empty-state-btn" id="resetFiltersBtn">
                        <i class="fas fa-redo"></i> Réinitialiser les filtres
                    </button>
                </div>
            `;
            
            document.getElementById('resetFiltersBtn')?.addEventListener('click', resetFilters);
            return;
        }
        
        // Ajouter les cours filtrés
        filteredCourses.forEach(course => {
            const moduleClass = getModuleClass(course.module);
            const fileIcon = getFileIcon(course.type);
            const canPreview = ['PDF', 'Image', 'Txt'].includes(course.type);
            
            const courseElement = document.createElement('div');
            courseElement.className = 'course-card';
            courseElement.setAttribute('data-id', course.id);
            
            courseElement.innerHTML = `
                <div class="card-header">
                    <span class="course-module ${moduleClass}">${escapeHtml(course.module)}</span>
                    <h3 class="course-title">${escapeHtml(course.title)}</h3>
                </div>
                <div class="card-body">
                    <div class="course-meta">
                        <div class="course-type">
                            <i class="${fileIcon}"></i>
                            <span>${escapeHtml(course.type)} • ${escapeHtml(course.file_size)}</span>
                        </div>
                        <div class="course-date">
                            <i class="far fa-calendar-alt"></i>
                            <span>${course.date}</span>
                        </div>
                    </div>
                    <div class="course-description">
                        ${escapeHtml(course.description)}
                    </div>
                    ${course.uploader ? `
                    <div class="uploader-info">
                        <i class="fas fa-user-graduate"></i>
                        <span>Partagé par ${escapeHtml(course.uploader)}</span>
                    </div>
                    ` : ''}
                    <div class="course-stats">
                        <span><i class="fas fa-download"></i> ${course.downloads} téléchargements</span>
                        <span><i class="fas fa-eye"></i> ${course.views} vues</span>
                    </div>
                </div>
                <div class="card-footer">
                    <div class="action-buttons">
                        ${canPreview ? `
                        <a href="view.php?id=${course.id}" class="preview-btn" target="_blank">
                            <i class="fas fa-eye"></i> Voir
                        </a>
                        ` : ''}
                        <a href="download.php?id=${course.id}" class="download-btn">
                            <i class="fas fa-download"></i> Télécharger
                        </a>
                    </div>
                    <div class="course-actions">
                        <button class="action-btn share-btn" data-title="${escapeHtml(course.title)}" title="Partager">
                            <i class="fas fa-share-alt"></i>
                        </button>
                    </div>
                </div>
            `;
            
            container.appendChild(courseElement);
        });
        
        // Réattacher les événements
        attachShareButtons();
    }
    
    // Mettre à jour le compteur de cours
    function updateCourseCount() {
        const countElement = document.getElementById('coursesCount');
        const totalElement = document.querySelector('.stat-number:first-child');
        
        if (countElement) {
            countElement.textContent = `(${coursesData.length})`;
        }
        
        if (totalElement) {
            totalElement.textContent = coursesData.length;
        }
    }
    
    // Mettre à jour les statistiques
    function updateStats() {
        const today = new Date().toLocaleDateString('fr-FR');
        const todayUploads = coursesData.filter(course => {
            const courseDate = new Date(course.date).toLocaleDateString('fr-FR');
            return courseDate === today;
        }).length;
        
        const todayElement = document.querySelector('.stat-number:nth-child(2)');
        if (todayElement) {
            todayElement.textContent = todayUploads;
        }
    }
    
    // Fonctions utilitaires
    function getModuleClass(module) {
        const classMap = {
            'Mathématiques': 'module-math',
            'Web': 'module-web',
            'Programmation': 'module-programming',
            'Réseaux': 'module-network',
            'Autres modules': 'module-other'
        };
        return classMap[module] || 'module-other';
    }
    
    function getFileIcon(type) {
        const iconMap = {
            'PDF': 'fas fa-file-pdf',
            'Document': 'fas fa-file-word',
            'Txt': 'fas fa-file-alt',
            'Présentation': 'fas fa-file-powerpoint',
            'Image': 'fas fa-file-image'
        };
        return iconMap[type] || 'fas fa-file';
    }
    
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    // Recherche et filtrage
    const searchInput = document.getElementById('searchInput');
    const moduleFilter = document.getElementById('moduleFilter');
    
    if (searchInput && moduleFilter) {
        // Debounce pour la recherche
        let searchTimeout;
        searchInput.addEventListener('input', function() {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                updateCoursesDisplay();
            }, 300);
        });
        
        moduleFilter.addEventListener('change', function() {
            updateCoursesDisplay();
        });
    }
    
    // Réinitialiser les filtres
    function resetFilters() {
        if (searchInput) searchInput.value = '';
        if (moduleFilter) moduleFilter.value = 'all';
        updateCoursesDisplay();
    }
    
    // Bouton d'upload mobile
    const mobileUploadBtn = document.getElementById('mobileUploadBtn');
    const firstUploadBtn = document.getElementById('firstUploadBtn');
    
    if (mobileUploadBtn) {
        mobileUploadBtn.addEventListener('click', () => {
            document.querySelector('.upload-section').scrollIntoView({ behavior: 'smooth' });
            document.getElementById('courseTitle').focus();
        });
    }
    
    if (firstUploadBtn) {
        firstUploadBtn.addEventListener('click', () => {
            document.querySelector('.upload-section').scrollIntoView({ behavior: 'smooth' });
            document.getElementById('courseTitle').focus();
        });
    }
    
    // Boutons de partage
    function attachShareButtons() {
        document.querySelectorAll('.share-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const title = this.getAttribute('data-title');
                const url = window.location.href;
                
                if (navigator.share) {
                    navigator.share({
                        title: title,
                        text: 'Regarde ce cours sur Cours Récent : ' + title,
                        url: url
                    });
                } else {
                    navigator.clipboard.writeText(url);
                    showToast('Lien copié dans le presse-papier !');
                }
            });
        });
    }
    
    function showToast(message) {
        const toast = document.createElement('div');
        toast.className = 'toast-notification';
        toast.textContent = message;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.add('hide');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
    
    // Ajouter les styles CSS
    const style = document.createElement('style');
    style.textContent = `
        .toast-notification {
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: #27ae60;
            color: white;
            padding: 12px 20px;
            border-radius: 6px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            z-index: 1001;
            animation: slideIn 0.3s ease-out;
        }
        
        .toast-notification.hide {
            animation: slideOut 0.3s ease-out;
        }
        
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
        
        .refresh-indicator {
            position: fixed;
            top: 10px;
            right: 10px;
            background: #3498db;
            color: white;
            padding: 5px 10px;
            border-radius: 4px;
            font-size: 0.8rem;
            z-index: 1000;
            display: none;
        }
        
        .refresh-indicator.active {
            display: block;
            animation: pulse 2s infinite;
        }
        
        @keyframes pulse {
            0% { opacity: 0.7; }
            50% { opacity: 1; }
            100% { opacity: 0.7; }
        }
    `;
    document.head.appendChild(style);
    
    // Créer l'indicateur de rafraîchissement
    const refreshIndicator = document.createElement('div');
    refreshIndicator.className = 'refresh-indicator';
    refreshIndicator.innerHTML = '<i class="fas fa-sync-alt"></i> Actualisation automatique';
    document.body.appendChild(refreshIndicator);
    
    // Fonction pour afficher l'indicateur de rafraîchissement
    function showRefreshIndicator() {
        refreshIndicator.classList.add('active');
        setTimeout(() => {
            refreshIndicator.classList.remove('active');
        }, 2000);
    }
    
    // Modifier loadCourses pour afficher l'indicateur
    const originalLoadCourses = loadCourses;
    loadCourses = async function() {
        showRefreshIndicator();
        await originalLoadCourses();
    };
    
    // Démarrer l'actualisation automatique
    setupAutoRefresh();
    
    // Attacher les boutons de partage initiaux
    attachShareButtons();
    
    // Extraire les cours du DOM au démarrage
    extractCoursesFromDOM();
});