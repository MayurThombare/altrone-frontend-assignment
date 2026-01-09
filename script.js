$(document).ready(function() {
    // State Management
    let cart = []; 
    let allProducts = [];

    // Fetch product data from JSON source.
    
    $.getJSON('products.json', function(data) {
        allProducts = data;
        renderProducts(allProducts);
    }).fail(function() {
        console.error("AJAX Error: Ensure you are using a Live Server.");
    });


    /**
     * Renders the product grid based on the provided items.
     * @param {Array} items - List of product objects to display.
     */
    function renderProducts(items) {
        const grid = $('#product-grid');
        grid.empty();
        
        if (items.length === 0) {
            grid.append('<div class="col-12 text-center text-muted my-5"><p>No products found.</p></div>');
            return;
        }

        items.forEach(p => {
            const isInCart = cart.some(c => c.id === p.id);
            
            grid.append(`
                <div class="col-lg-4 col-md-6 mb-4 product-item">
                    <div class="card product-card h-100">
                        ${isInCart ? '<div class="cart-badge"><i class="fa-solid fa-check"></i> In Cart</div>' : ''}

                        <div class="img-container" data-id="${p.id}">
                            <img src="${p.img}" class="card-img-top" alt="${p.name}">
                        </div>
                        
                        <div class="card-body p-4 d-flex flex-column">
                            <h5 class="card-title fw-bold mb-1">${p.name}</h5>
                            <p class="text-muted small mb-3">Click image for details</p>
                            
                            <div class="mt-auto">
                                <div class="d-flex justify-content-between align-items-center mb-3">
                                    <span class="fw-bold fs-5 text-dark">${p.price}</span>
                                    <button class="btn ${isInCart ? 'btn-success disabled' : 'btn-add'} add-to-cart" 
                                            data-id="${p.id}" ${isInCart ? 'disabled' : ''}>
                                        ${isInCart ? '<i class="fa-solid fa-check"></i> Added' : '<i class="fa-solid fa-cart-shopping"></i> Add'}
                                    </button>
                                </div>
                                <button class="btn btn-remove-premium remove-card" data-id="${p.id}">
                                    <i class="fa-solid fa-trash-can"></i> Remove
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `);
        });
    }

    /**
     * Renders the cart sidebar content.
     * Calculates the total price handling Indian currency formatting.
     */
    function renderSidebar() {
        const container = $('#cart-items-container');
        container.empty();
        let totalPrice = 0;

        if (cart.length === 0) {
            container.html('<div class="text-center text-muted mt-5"><i class="fa-solid fa-cart-arrow-down fs-1 mb-3"></i><p>Your cart is empty.</p></div>');
            $('#cart-total-price').text('₹0');
            return;
        }

        cart.forEach(item => {
            const product = allProducts.find(p => p.id === item.id);
            if (product) { 
                // Parse currency string (e.g., "₹1,200") to float
                const priceNum = parseFloat(product.price.replace(/[₹,]/g, ''));
                totalPrice += priceNum * item.qty;

                container.append(`
                    <div class="cart-item d-flex align-items-center p-2 mb-3">
                        <img src="${product.img}" class="cart-item-img me-3">
                        <div class="flex-grow-1">
                            <h6 class="mb-0 small fw-bold">${product.name}</h6>
                            <small class="text-muted">${product.price}</small>
                        </div>
                        <div class="d-flex align-items-center gap-2">
                            <button class="qty-btn decrease-qty" data-id="${item.id}">-</button>
                            <span class="fw-bold small">${item.qty}</span>
                            <button class="qty-btn increase-qty" data-id="${item.id}">+</button>
                        </div>
                        <button class="btn btn-link text-danger ms-2 remove-sidebar-item" data-id="${item.id}">
                            <i class="fa-solid fa-xmark"></i>
                        </button>
                    </div>
                `);
            }
        });
        
        // Format total back to Indian Locale
        $('#cart-total-price').text('₹' + totalPrice.toLocaleString('en-IN'));
    }

    function updateCartVisualsOnly() {
        const totalCount = cart.reduce((acc, item) => acc + item.qty, 0);
        const badge = $('#cart-count-badge');
        
        badge.text(totalCount).addClass('pulse-badge');
        setTimeout(() => badge.removeClass('pulse-badge'), 400);
        
        renderSidebar();
    }

    /**
     * Full Update: Refreshes sidebar, badge, AND the product grid.
     * Used when items are added or completely removed (changing button state).
     */
    function updateFullUI() {
        updateCartVisualsOnly();
        renderProducts(allProducts);
    }

    /* EVENT LISTENERS */

    // 1. Cart Actions
    $(document).on('click', '.add-to-cart', function() {
        const id = $(this).data('id');
        const existingItem = cart.find(c => c.id === id);
        
        if (existingItem) { 
            existingItem.qty++; 
        } else { 
            cart.push({ id: id, qty: 1 }); 
        }
        updateFullUI(); 
    });

    $(document).on('click', '.remove-card', function() {
        const id = $(this).data('id');
        
        // Remove from cart if present
        if (cart.some(c => c.id === id)) {
            cart = cart.filter(c => c.id !== id);
            updateCartVisualsOnly();
        }
        
        // Remove from local data source and animate
        allProducts = allProducts.filter(p => p.id !== id);
        $(this).closest('.product-item').fadeOut(400, function() { $(this).remove(); });
    });

    // 2. Sidebar Controls
    $(document).on('click', '.increase-qty', function() {
        const id = $(this).data('id');
        const item = cart.find(c => c.id === id);
        if (item) { 
            item.qty++; 
            updateCartVisualsOnly(); 
        }
    });

    $(document).on('click', '.decrease-qty', function() {
        const id = $(this).data('id');
        const item = cart.find(c => c.id === id);
        
        if (item) {
            if (item.qty > 1) {
                item.qty--;
                updateCartVisualsOnly();
            } else {
                // Item count reached 0, remove entirely and refresh grid
                cart = cart.filter(c => c.id !== id);
                updateFullUI(); 
            }
        }
    });

    $(document).on('click', '.remove-sidebar-item', function() {
        const id = $(this).data('id');
        cart = cart.filter(c => c.id !== id);
        updateFullUI();
    });

    // 3. Product Details Modal
    $(document).on('click', '.img-container', function() {
        const id = $(this).data('id');
        const product = allProducts.find(p => p.id === id);
        
        if (product) {
            $('#modalProductName').text(product.name);
            $('#modalProductImg').attr('src', product.img);
            $('#modalProductDetails').text(product.details);
            $('#modalProductPrice').text(product.price);
            $('#productModal').modal('show');
        }
    });

    // 4. Search Functionality
    $('#productSearch').on('keyup', function() {
        const val = $(this).val().toLowerCase();
        const clearBtn = $('#clearSearchBtn');
        
        val.length > 0 ? clearBtn.removeClass('d-none') : clearBtn.addClass('d-none');

        const filtered = allProducts.filter(p => p.name.toLowerCase().includes(val));
        renderProducts(filtered);
    });

    $('#clearSearchBtn').on('click', function() {
        $('#productSearch').val('').focus();
        $(this).addClass('d-none');
        renderProducts(allProducts);
    });

    /* NAVIGATION & SCROLL Detection */
    
    let isManualScrolling = false;

    function updateActiveLink(targetId) {
        $('.navbar-nav .nav-link').removeClass('active');
        $(targetId).addClass('active');
    }

    function scrollToSection(targetId) {
        isManualScrolling = true; 
        
        let scrollTarget = 0;
        if (targetId === '#nav-products-link') {
            scrollTarget = $("#product-section").offset().top - 140;
        }

        updateActiveLink(targetId);
        
        $('html, body').animate({ scrollTop: scrollTarget }, 800, function() {
            isManualScrolling = false;
        });
    }

    // Nav Event Handlers
    $('#nav-products-link').on('click', function(e) { 
        e.preventDefault(); 
        scrollToSection('#nav-products-link'); 
    });

    $('#nav-home-link, #nav-logo').on('click', function(e) { 
        e.preventDefault(); 
        scrollToSection('#nav-home-link'); 
    });

    // Scroll Listener
    $(window).scroll(function() {
        if (isManualScrolling) return;

        const scrollPos = $(window).scrollTop();
        const productSectionTop = $('#product-section').offset().top - 150; 

        if (scrollPos >= productSectionTop) {
            updateActiveLink('#nav-products-link');
        } else {
            updateActiveLink('#nav-home-link');
        }
    });

    // Initial render call
    renderSidebar(); 
});