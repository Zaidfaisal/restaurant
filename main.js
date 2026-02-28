document.addEventListener('DOMContentLoaded', () => {
    console.log('Aura Kitchen initialized');

    // Navbar scroll effect
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Intersection Observer for scroll animations
    const observerOptions = {
        threshold: 0.2,
        rootMargin: "0px 0px -50px 0px"
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Optional: stop observing once shown
                // observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.animate-fade-up').forEach(el => {
        observer.observe(el);
    });

    // Mobile Menu Toggle
    const menuToggle = document.getElementById('mobile-menu');
    const navLinks = document.querySelector('.nav-links');

    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('active');
            navLinks.classList.toggle('active');

            // Prevent scrolling when menu is open
            document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : 'initial';
        });
    }

    // Close menu when link is clicked
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            menuToggle.classList.remove('active');
            navLinks.classList.remove('active');
            document.body.style.overflow = 'initial';
        });
    });
    // --- Shopping Cart Logic ---
    let cart = [];
    const cartDrawer = document.getElementById('cart-drawer');
    const cartToggle = document.getElementById('cart-toggle');
    const closeCart = document.getElementById('close-cart');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartCount = document.getElementById('cart-count');
    const cartTotalPrice = document.getElementById('cart-total-price');
    const checkoutForm = document.getElementById('checkout-form');
    const checkoutBtn = document.getElementById('checkout-btn');
    const submitOrderBtn = document.getElementById('submit-order');

    // Toggle Cart Drawer
    if (cartToggle) {
        cartToggle.addEventListener('click', () => {
            cartDrawer.classList.add('active');
        });
    }

    if (closeCart) {
        closeCart.addEventListener('click', () => {
            cartDrawer.classList.remove('active');
            // Reset checkout view when closing
            if (checkoutForm) checkoutForm.style.display = 'none';
            if (checkoutBtn) checkoutBtn.style.display = 'block';
            if (submitOrderBtn) submitOrderBtn.style.display = 'none';
        });
    }

    // Add to Cart Functionality
    const addToCartButtons = document.querySelectorAll('.add-to-cart');
    addToCartButtons.forEach(button => {
        button.addEventListener('click', () => {
            const name = button.getAttribute('data-name');
            const price = parseFloat(button.getAttribute('data-price'));

            addItemToCart(name, price);

            // Pulse animation for cart toggle
            cartToggle.style.transform = 'scale(1.2)';
            setTimeout(() => {
                cartToggle.style.transform = 'scale(1)';
            }, 200);

            // Open cart on first item added
            if (cart.length === 1) {
                cartDrawer.classList.add('active');
            }
        });
    });

    function addItemToCart(name, price) {
        const existingItem = cart.find(item => item.name === name);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ name, price, quantity: 1 });
        }
        updateCartUI();
    }

    function updateCartUI() {
        // Update Total Count (sum of quantities)
        const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalCount;

        // Clear and Update Items
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-msg">Your cart is empty.</p>';
            if (checkoutBtn) checkoutBtn.disabled = true;
        } else {
            if (checkoutBtn) checkoutBtn.disabled = false;
            cartItemsContainer.innerHTML = '';
            cart.forEach((item, index) => {
                const itemEl = document.createElement('div');
                itemEl.className = 'cart-item';
                itemEl.innerHTML = `
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <p>Rs. ${item.price.toLocaleString()} x ${item.quantity}</p>
                    </div>
                    <div class="quantity-controls" style="display:flex; align-items:center; gap:0.5rem;">
                        <button class="qty-btn minus" data-index="${index}" style="background:rgba(255,255,255,0.1); border:none; color:white; width:25px; height:25px; border-radius:5px; cursor:pointer;">-</button>
                        <span>${item.quantity}</span>
                        <button class="qty-btn plus" data-index="${index}" style="background:rgba(255,255,255,0.1); border:none; color:white; width:25px; height:25px; border-radius:5px; cursor:pointer;">+</button>
                    </div>
                `;
                cartItemsContainer.appendChild(itemEl);
            });

            // Bind quantity buttons
            document.querySelectorAll('.qty-btn.plus').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const idx = e.target.getAttribute('data-index');
                    cart[idx].quantity += 1;
                    updateCartUI();
                });
            });

            document.querySelectorAll('.qty-btn.minus').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const idx = e.target.getAttribute('data-index');
                    if (cart[idx].quantity > 1) {
                        cart[idx].quantity -= 1;
                    } else {
                        cart.splice(idx, 1);
                    }
                    updateCartUI();
                });
            });
        }

        // Update Total bill
        const totalValue = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        cartTotalPrice.textContent = `Rs. ${totalValue.toLocaleString()}`;
    }

    // Checkout Flow
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length > 0) {
                checkoutForm.style.display = 'block';
                checkoutBtn.style.display = 'none';
                submitOrderBtn.style.display = 'block';
            }
        });
    }

    if (submitOrderBtn) {
        submitOrderBtn.addEventListener('click', async () => {
            const name = document.getElementById('cust-name').value;
            const phone = document.getElementById('cust-phone').value;
            const address = document.getElementById('cust-address').value;

            if (!name || !phone || !address) {
                alert('Please fill in all details.');
                return;
            }

            const totalValue = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const orderData = {
                customer: { name, phone, address },
                items: cart,
                total: totalValue,
                timestamp: new Date().toISOString()
            };

            try {
                // Save to "Database" (LocalStorage)
                const existingOrders = JSON.parse(localStorage.getItem('aura_kitchen_orders') || '[]');
                existingOrders.push(orderData);
                localStorage.setItem('aura_kitchen_orders', JSON.stringify(existingOrders));

                // Optional: Try to send to server if ever setup
                /*
                await fetch('/api/orders', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(orderData)
                });
                */

                alert('Order placed successfully! You can view it in the Admin Dashboard.');

                // Clear Cart and Reset UI
                cart = [];
                updateCartUI();
                cartDrawer.classList.remove('active');

                // Reset form
                if (checkoutForm) checkoutForm.style.display = 'none';
                if (checkoutBtn) checkoutBtn.style.display = 'block';
                if (submitOrderBtn) submitOrderBtn.style.display = 'none';
                document.getElementById('cust-name').value = '';
                document.getElementById('cust-phone').value = '';
                document.getElementById('cust-address').value = '';

            } catch (error) {
                console.error('Submission error:', error);
                alert('There was an error placing your order.');
            }
        });
    }
});
