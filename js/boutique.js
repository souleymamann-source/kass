document.addEventListener('DOMContentLoaded', () => {
    const modal = document.getElementById('boutique-modal');
    const openModalBtn = document.getElementById('creer-boutique-btn');
    const closeModalBtn = document.querySelector('.close-button');
    const addProduitBtn = document.getElementById('add-produit-btn');
    const produitsContainer = document.getElementById('produits-container');
    const boutiqueForm = document.getElementById('boutique-form');
    const boutiquesGrid = document.getElementById('boutiques-grid');
    const marcheSelect = document.getElementById('marche-select');

    // --- Gestion de la modale ---

    // Ouvrir la modale
    openModalBtn.addEventListener('click', () => {
        modal.style.display = 'block';
    });

    // Fermer la modale avec le bouton (X)
    closeModalBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    // Fermer la modale en cliquant en dehors
    window.addEventListener('click', (event) => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });

    // --- Ajout dynamique de champs de produit ---

    let produitIndex = 0;
    addProduitBtn.addEventListener('click', () => {
        produitIndex++;
        const produitDiv = document.createElement('div');
        produitDiv.classList.add('produit-inputs');
        produitDiv.innerHTML = `
            <h4 class="font-bold mb-2">Produit #${produitIndex}</h4>
            <div class="mb-2">
                <label for="produit-nom-${produitIndex}" class="block text-gray-700 font-bold mb-1">Nom du produit</label>
                <input type="text" id="produit-nom-${produitIndex}" name="produits[${produitIndex}][nom]" class="w-full px-3 py-2 border rounded" required>
            </div>
            <div class="mb-2">
                <label for="produit-desc-${produitIndex}" class="block text-gray-700 font-bold mb-1">Description</label>
                <textarea id="produit-desc-${produitIndex}" name="produits[${produitIndex}][description]" class="w-full px-3 py-2 border rounded" required></textarea>
            </div>
            <div class="mb-2">
                <label for="produit-categorie-${produitIndex}" class="block text-gray-700 font-bold mb-1">Catégorie</label>
                <select id="produit-categorie-${produitIndex}" name="produits[${produitIndex}][categorie]" class="w-full px-3 py-2 border rounded" required>
                    <option value="vetements">Vêtements</option>
                    <option value="alimentation">Alimentation</option>
                    <option value="maison">Maison</option>
                    <option value="artisanat">Artisanat</option>
                    <option value="autre">Autre</option>
                </select>
            </div>
            <div class="mb-2">
                <label for="produit-prix-${produitIndex}" class="block text-gray-700 font-bold mb-1">Prix (en FCFA)</label>
                <input type="number" id="produit-prix-${produitIndex}" name="produits[${produitIndex}][prix]" class="w-full px-3 py-2 border rounded" min="0" step="0.01" required>
            </div>
            <div class="mb-2">
                <label for="produit-img-${produitIndex}" class="block text-gray-700 font-bold mb-1">Image du produit</label>
                <input type="file" id="produit-img-${produitIndex}" name="produits[${produitIndex}][image]" class="w-full px-3 py-2 border rounded" accept="image/*" required>
            </div>
            <button type="button" class="remove-produit-btn bg-red-500 hover:bg-red-600 text-white font-bold py-1 px-3 rounded text-sm">Supprimer ce produit</button>
        `;
        produitsContainer.appendChild(produitDiv);
    });

    // Supprimer un champ de produit
    produitsContainer.addEventListener('click', (event) => {
        if (event.target.classList.contains('remove-produit-btn')) {
            event.target.parentElement.remove();
        }
    });


    // --- Soumission du formulaire ---

    boutiqueForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        
        const formData = new FormData(boutiqueForm);
        const boutiqueData = {
            id: 'boutique-' + Date.now(),
            nom: formData.get('nom'),
            marche: formData.get('marche'),
            localisation: formData.get('localisation'),
            produits: []
        };

        const produitInputs = produitsContainer.querySelectorAll('.produit-inputs');
        for (let i = 0; i < produitInputs.length; i++) {
            const produitDiv = produitInputs[i];
            const realIndex = Array.from(produitsContainer.children).indexOf(produitDiv);
            const fileInput = produitDiv.querySelector('input[type="file"]');
            let imageData = '';
            if (fileInput.files[0]) {
                imageData = await readFileAsDataURL(fileInput.files[0]);
            }
            const produit = {
                nom: formData.get(`produits[${realIndex + 1}][nom]`),
                description: formData.get(`produits[${realIndex + 1}][description]`),
                prix: parseFloat(formData.get(`produits[${realIndex + 1}][prix]`)),
                categorie: formData.get(`produits[${realIndex + 1}][categorie]`),
                image: imageData,
                createdAt: new Date().toISOString()
            };
            boutiqueData.produits.push(produit);
        }

        console.log('Données de la boutique:', boutiqueData); // Pour le débogage

        // Sauvegarder dans localStorage
        const boutiques = JSON.parse(localStorage.getItem('boutiques')) || [];
        boutiques.push(boutiqueData);
        localStorage.setItem('boutiques', JSON.stringify(boutiques));

        // Fermer la modale et rafraîchir l'affichage
        modal.style.display = 'none';
        boutiqueForm.reset();
        produitsContainer.innerHTML = '';
        produitIndex = 0;
        afficherBoutiques();
    });

    function readFileAsDataURL(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    // --- Affichage des boutiques ---

    function getMarcheNom(value) {
        switch (value) {
            case 'central': return 'Marché Central';
            case 'katako': return 'Marché Katako';
            case 'sabon': return 'Marché Sabon Gari';
            default: return 'Inconnu';
        }
    }

    function afficherBoutiques() {
        const boutiques = JSON.parse(localStorage.getItem('boutiques')) || [];
        const filtre = marcheSelect.value;

        // On vide la grille existante, mais on garde les boutiques "par défaut" du HTML
        const defaultBoutiques = document.querySelectorAll('.boutique-card[data-marche]');
        boutiquesGrid.innerHTML = ''; // Vider complètement pour reconstruire
        defaultBoutiques.forEach(b => boutiquesGrid.appendChild(b));


        boutiques.forEach(boutique => {
            const boutiqueCard = document.createElement('div');
            boutiqueCard.classList.add('boutique-card', 'bg-white', 'rounded-lg', 'shadow-lg', 'overflow-hidden');
            boutiqueCard.dataset.marche = boutique.marche; // Pour le filtre

            boutiqueCard.innerHTML = `
                <img src="${boutique.produits[0]?.image || 'https://via.placeholder.com/400x250'}" alt="${boutique.nom}" class="w-full h-48 object-cover">
                <div class="p-6">
                    <h3 class="text-2xl font-bold mb-2">${boutique.nom}</h3>
                    <p class="text-gray-700 mb-4">Une nouvelle boutique excitante !</p> 
                    <div class="flex items-center text-gray-600 mb-4">
                        <i class="fa-solid fa-location-dot mr-2"></i>
                        <span>${getMarcheNom(boutique.marche)}${boutique.localisation ? ' - ' + boutique.localisation : ''}</span>
                    </div>
                    <a href="produits.html?boutique=${boutique.id}" class="text-amber-600 hover:text-amber-800 font-bold">Visiter la boutique &rarr;</a>
                </div>
            `;
            boutiquesGrid.appendChild(boutiqueCard);
        });
        
        filtrerBoutiques(); // Appliquer le filtre après avoir tout ajouté
    }
    
    // --- Filtrage des boutiques ---
    
    function filtrerBoutiques() {
        const filtre = marcheSelect.value;
        const allBoutiques = boutiquesGrid.querySelectorAll('.boutique-card');

        allBoutiques.forEach(boutique => {
            if (filtre === 'tous' || boutique.dataset.marche === filtre) {
                boutique.style.display = 'block';
            } else {
                boutique.style.display = 'none';
            }
        });
    }

    marcheSelect.addEventListener('change', filtrerBoutiques);


    // --- Initialisation ---
    afficherBoutiques();
});