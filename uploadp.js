// upload-progress.js - Version améliorée avec gestion d'erreurs
document.addEventListener('DOMContentLoaded', function() {
    const uploadForm = document.getElementById('uploadForm');
    if (!uploadForm) return;
    
    uploadForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Validation basique
        const fileInput = document.getElementById('fileUpload');
        if (!fileInput.files.length) {
            alert('Veuillez sélectionner un fichier');
            return;
        }
        
        const formData = new FormData(this);
        const xhr = new XMLHttpRequest();
        
        // Créer une barre de progression
        const progressHTML = `
            <div id="progressContainer" style="
                margin: 20px 0;
                padding: 20px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                border-radius: 12px;
                box-shadow: 0 4px 15px rgba(0,0,0,0.2);
            ">
                <div style="display: flex; align-items: center; margin-bottom: 15px;">
                    <div style="
                        width: 40px;
                        height: 40px;
                        background: white;
                        border-radius: 50%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        margin-right: 15px;
                    ">
                        <i class="fas fa-upload" style="color: #667eea; font-size: 1.2rem;"></i>
                    </div>
                    <div style="flex: 1;">
                        <div style="color: white; font-weight: 600; font-size: 1.1rem;" id="uploadStatus">
                            Envoi en cours...
                        </div>
                        <div style="color: rgba(255,255,255,0.8); font-size: 0.9rem;" id="uploadDetails">
                            Préparation du fichier...
                        </div>
                    </div>
                    <div style="color: white; font-weight: 700; font-size: 1.5rem;" id="progressPercent">
                        0%
                    </div>
                </div>
                <div style="
                    height: 12px;
                    background: rgba(255,255,255,0.3);
                    border-radius: 6px;
                    overflow: hidden;
                    box-shadow: inset 0 2px 4px rgba(0,0,0,0.1);
                ">
                    <div id="progressBar" style="
                        height: 100%;
                        background: linear-gradient(90deg, #4facfe 0%, #00f2fe 100%);
                        width: 0%;
                        transition: width 0.3s ease;
                        box-shadow: 0 2px 4px rgba(0,0,0,0.2);
                    "></div>
                </div>
            </div>
        `;
        
        // Insérer la barre de progression
        const existingProgress = document.getElementById('progressContainer');
        if (existingProgress) {
            existingProgress.remove();
        }
        uploadForm.insertAdjacentHTML('afterend', progressHTML);
        
        // Désactiver le formulaire
        const inputs = uploadForm.querySelectorAll('input, button, textarea, select');
        inputs.forEach(input => input.disabled = true);
        
        // Suivre la progression de l'upload
        xhr.upload.addEventListener('progress', function(e) {
            if (e.lengthComputable) {
                const percent = Math.round((e.loaded / e.total) * 100);
                const progressBar = document.getElementById('progressBar');
                const progressPercent = document.getElementById('progressPercent');
                const uploadDetails = document.getElementById('uploadDetails');
                
                if (progressBar && progressPercent && uploadDetails) {
                    progressBar.style.width = percent + '%';
                    progressPercent.textContent = percent + '%';
                    
                    // Calculer la taille envoyée
                    const loadedMB = (e.loaded / (1024 * 1024)).toFixed(2);
                    const totalMB = (e.total / (1024 * 1024)).toFixed(2);
                    uploadDetails.textContent = `${loadedMB} MB / ${totalMB} MB`;
                }
            }
        });
        
        // Quand l'upload commence
        xhr.upload.addEventListener('loadstart', function() {
            const uploadStatus = document.getElementById('uploadStatus');
            if (uploadStatus) {
                uploadStatus.textContent = 'Envoi en cours...';
            }
        });
        
        // Quand l'upload est terminé
        xhr.addEventListener('load', function() {
            const progressBar = document.getElementById('progressBar');
            const uploadStatus = document.getElementById('uploadStatus');
            const uploadDetails = document.getElementById('uploadDetails');
            const progressPercent = document.getElementById('progressPercent');
            
            if (xhr.status === 200) {
                try {
                    const response = JSON.parse(xhr.responseText);
                    
                    if (response.success) {
                        // Succès
                        if (progressBar) {
                            progressBar.style.background = 'linear-gradient(90deg, #11998e 0%, #38ef7d 100%)';
                        }
                        if (uploadStatus) {
                            uploadStatus.innerHTML = '<i class="fas fa-check-circle"></i> Upload réussi !';
                        }
                        if (uploadDetails) {
                            uploadDetails.textContent = 'Redirection en cours...';
                        }
                        if (progressPercent) {
                            progressPercent.innerHTML = '<i class="fas fa-check"></i>';
                        }
                        
                        // Rediriger après 1.5 secondes
                        setTimeout(() => {
                            window.location.href = 'index.php?upload_success=true';
                        }, 1500);
                    } else {
                        // Erreur retournée par le serveur
                        showError(response.error || 'Erreur inconnue');
                    }
                } catch (e) {
                    // Si la réponse n'est pas du JSON, considérer que c'est un succès
                    // (pour compatibilité avec l'ancien système)
                    console.log('Réponse non-JSON, redirection...');
                    setTimeout(() => {
                        window.location.href = 'index.php?upload_success=true';
                    }, 1500);
                }
            } else {
                showError('Erreur serveur (Code: ' + xhr.status + ')');
            }
        });
        
        // En cas d'erreur réseau
        xhr.addEventListener('error', function() {
            showError('Erreur réseau - Vérifiez votre connexion');
        });
        
        // En cas de timeout
        xhr.addEventListener('timeout', function() {
            showError('Timeout - Le serveur met trop de temps à répondre');
        });
        
        // Fonction pour afficher les erreurs
        function showError(message) {
            const progressBar = document.getElementById('progressBar');
            const uploadStatus = document.getElementById('uploadStatus');
            const uploadDetails = document.getElementById('uploadDetails');
            const progressPercent = document.getElementById('progressPercent');
            
            if (progressBar) {
                progressBar.style.background = 'linear-gradient(90deg, #eb3349 0%, #f45c43 100%)';
            }
            if (uploadStatus) {
                uploadStatus.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Erreur !';
            }
            if (uploadDetails) {
                uploadDetails.textContent = message;
            }
            if (progressPercent) {
                progressPercent.innerHTML = '<i class="fas fa-times"></i>';
            }
            
            // Réactiver le formulaire après 3 secondes
            setTimeout(() => {
                inputs.forEach(input => input.disabled = false);
                const progressContainer = document.getElementById('progressContainer');
                if (progressContainer) {
                    progressContainer.remove();
                }
            }, 3000);
        }
        
        // Configurer et envoyer la requête
        xhr.open('POST', uploadForm.action);
        xhr.setRequestHeader('X-Requested-With', 'XMLHttpRequest'); // Indiquer que c'est une requête AJAX
        xhr.timeout = 60000; // Timeout de 60 secondes
        xhr.send(formData);
    });
});