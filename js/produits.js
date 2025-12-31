document.addEventListener('DOMContentLoaded', () => {
    const productGrid = document.getElementById('product-grid');
    const pageTitle = document.querySelector('h2.text-4xl');
    const categoryFilter = document.getElementById('category-filter');
    const sortOrder = document.getElementById('sort-order');

    let allProducts = [];

    function loadProducts() {
        const boutiques = JSON.parse(localStorage.getItem('boutiques')) || [];
        allProducts = [];
        boutiques.forEach(boutique => {
            if (boutique.produits) {
                boutique.produits.forEach(produit => {
                    allProducts.push({ ...produit, boutiqueId: boutique.id, boutiqueNom: boutique.nom });
                });
            }
        });
        // Add static products if any, but for now, assume all from boutiques
    }

    function renderProducts(products) {
        productGrid.innerHTML = '';
        products.forEach(produit => {
            const productCard = document.createElement('div');
            productCard.classList.add('bg-white', 'rounded-lg', 'shadow-lg', 'overflow-hidden', 'flex', 'flex-col', 'product-card');
            productCard.innerHTML = `
                <img src="${produit.image || 'https://via.placeholder.com/300x200'}" alt="${produit.nom}" class="w-full h-48 object-cover">
                <div class="p-6 flex flex-col grow">
                    <h3 class="text-xl font-bold mb-2">${produit.nom}</h3>
                    <p class="text-gray-700 mb-4 grow">${produit.description}</p>
                    <div class="flex justify-between items-center mt-auto">
                        <span class="text-2xl font-bold text-amber-600 price">${produit.prix} FCFA</span>
                        <button class="bg-amber-600 hover:bg-amber-700 text-white font-bold py-2 px-4 rounded add-to-cart">
                            <i class="fa-solid fa-cart-plus"></i> Ajouter
                        </button>
                    </div>
                </div>
            `;
            productGrid.appendChild(productCard);
        });
    }

    function filterAndSortProducts() {
        let filtered = allProducts;
        const category = categoryFilter.value;
        if (category !== 'all') {
            filtered = filtered.filter(p => p.categorie === category);
        }
        const sort = sortOrder.value;
        if (sort === 'newest') {
            filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        } else if (sort === 'oldest') {
            filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        } else if (sort === 'price-low') {
            filtered.sort((a, b) => a.prix - b.prix);
        } else if (sort === 'price-high') {
            filtered.sort((a, b) => b.prix - a.prix);
        }
        renderProducts(filtered);
    }

    const urlParams = new URLSearchParams(window.location.search);
    const boutiqueId = urlParams.get('boutique');

    if (boutiqueId) {
        const boutiques = JSON.parse(localStorage.getItem('boutiques')) || [];
        const boutique = boutiques.find(b => b.id === boutiqueId);

        if (boutique) {
            pageTitle.textContent = `Produits de ${boutique.nom}`;
            allProducts = boutique.produits.map(p => ({ ...p, boutiqueId: boutique.id, boutiqueNom: boutique.nom }));
            // Hide filters for boutique specific
            document.querySelector('.flex.justify-center.mb-8').style.display = 'none';
        } else {
            pageTitle.textContent = 'Boutique non trouvée';
            allProducts = [];
        }
    } else {
        loadProducts();
        categoryFilter.addEventListener('change', filterAndSortProducts);
        sortOrder.addEventListener('change', filterAndSortProducts);
    }

    filterAndSortProducts();
});
