document.addEventListener('DOMContentLoaded', () => {
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartTotalElement = document.getElementById('cart-total');
    const checkoutButton = document.getElementById('checkout-button');
    const emptyCartMessage = document.getElementById('empty-cart-message');
    const cartCount = document.getElementById('cart-count');
    const cartContainer = document.getElementById('cart-container');


    let cart = JSON.parse(localStorage.getItem('cart')) || [];

    function saveCart() {
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartUI();
    }

    function updateCartUI() {
        updateCartCount();
        renderCartItems();
        updateCartTotal();
        toggleEmptyCartMessage();
    }
    
    function updateCartCount() {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        if (cartCount) {
            cartCount.textContent = totalItems;
        }
    }

    function renderCartItems() {
        if (!cartItemsContainer) return;

        cartItemsContainer.innerHTML = '';
        cart.forEach((item, index) => {
            const itemElement = document.createElement('div');
            itemElement.className = 'flex items-center justify-between border-b py-4';
            itemElement.innerHTML = `
                <div class="flex items-center space-x-4">
                    <img src="${item.image || 'https://via.placeholder.com/100x100'}" alt="${item.name}" class="w-20 h-20 object-cover rounded">
                    <div>
                        <h3 class="text-lg font-bold">${item.name}</h3>
                        <p class="text-gray-600">${item.price} FCFA</p>
                    </div>
                </div>
                <div class="flex items-center space-x-4">
                    <button class="quantity-decrease bg-gray-200 hover:bg-gray-300 px-3 py-1 rounded" data-index="${index}">-</button>
                    <span class="font-bold">${item.quantity}</span>
                    <button class="quantity-increase bg-gray-200 hover:bg-gray-300 px-3 py-1 rounded" data-index="${index}">+</button>
                </div>
                <div>
                    <span class="font-bold">${item.price * item.quantity} FCFA</span>
                </div>
                <button class="remove-item text-red-600 hover:text-red-800" data-index="${index}">
                    <i class="fa-solid fa-trash"></i>
                </button>
            `;
            cartItemsContainer.appendChild(itemElement);
        });
    }

    function updateCartTotal() {
        if (!cartTotalElement) return;
        const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
        cartTotalElement.textContent = `${total} FCFA`;
    }

    function toggleEmptyCartMessage() {
        if (!emptyCartMessage || !cartContainer) return;
        if (cart.length === 0) {
            emptyCartMessage.classList.remove('hidden');
            if(checkoutButton) checkoutButton.classList.add('hidden');
            if(cartTotalElement) cartTotalElement.classList.add('hidden');
            if(cartItemsContainer) cartItemsContainer.classList.add('hidden');

        } else {
            emptyCartMessage.classList.add('hidden');
            if(checkoutButton) checkoutButton.classList.remove('hidden');
            if(cartTotalElement) cartTotalElement.classList.remove('hidden');
            if(cartItemsContainer) cartItemsContainer.classList.remove('hidden');
        }
    }

    function addToCart(product) {
        const existingItem = cart.find(item => item.name === product.name);
        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({ ...product, quantity: 1 });
        }
        saveCart();
    }
    
    if (cartItemsContainer) {
        cartItemsContainer.addEventListener('click', (e) => {
            const target = e.target;
            const index = target.closest('button')?.dataset.index;

            if (index === undefined) return;

            if (target.closest('.quantity-decrease')) {
                cart[index].quantity--;
                if (cart[index].quantity === 0) {
                    cart.splice(index, 1);
                }
            } else if (target.closest('.quantity-increase')) {
                cart[index].quantity++;
            } else if (target.closest('.remove-item')) {
                cart.splice(index, 1);
            }
            saveCart();
        });
    }

    if (checkoutButton) {
        checkoutButton.addEventListener('click', () => {
            alert('Commande passée avec succès!');
            cart = [];
            saveCart();
        });
    }

    // This is for adding items from other pages
    document.addEventListener('click', (e) => {
        if (e.target.closest('.add-to-cart')) {
            const button = e.target.closest('.add-to-cart');
            const card = button.closest('.product-card');
            const product = {
                name: card.querySelector('h3').textContent,
                price: parseFloat(card.querySelector('.price').textContent.replace(' FCFA', '')),
                image: card.querySelector('img').src,
            };
            addToCart(product);
        }
    });

    updateCartUI();
});