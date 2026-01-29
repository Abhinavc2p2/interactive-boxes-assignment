// Price data for each option
const priceData = {
    '1': { current: 10.00, original: 12.00 },
    '2': { current: 18.00, original: 24.00 },
    '3': { current: 24.00, original: 36.00 }
};

// Get all radio inputs and pricing options
const radioInputs = document.querySelectorAll('.radio-input');
const pricingOptions = document.querySelectorAll('.pricing-option');
const totalAmountElement = document.querySelector('.total-amount');

// Initialize the widget
function init() {
    // Add change event listeners to radio inputs
    radioInputs.forEach(radio => {
        radio.addEventListener('change', handleRadioChange);
    });

    // Add click event listeners to pricing option labels
    pricingOptions.forEach(option => {
        option.addEventListener('click', handleOptionClick);
    });

    // Initialize with default selection (2 Unit is checked and expanded)
    updateTotal();
}

// Handle radio button change
function handleRadioChange(event) {
    const selectedValue = event.target.value;
    const selectedOption = event.target.closest('.pricing-option');
    
    // Collapse all options
    pricingOptions.forEach(option => {
        option.classList.remove('expanded');
    });
    
    // Expand the selected option
    selectedOption.classList.add('expanded');
    
    updateTotal(selectedValue);
    
    // Log selection
    console.log(`Selected option: ${selectedValue} Unit(s)`);
}

// Handle clicking on the entire option (label)
function handleOptionClick(event) {
    // Find the radio input within this option
    const radio = event.currentTarget.querySelector('.radio-input');
    
    // If clicking on select elements, don't toggle radio
    if (event.target.tagName === 'SELECT') {
        return;
    }
    
    // Check this radio and expand
    if (radio && !radio.checked) {
        radio.checked = true;
        
        // Collapse all options
        pricingOptions.forEach(option => {
            option.classList.remove('expanded');
        });
        
        // Expand the clicked option
        event.currentTarget.classList.add('expanded');
        
        updateTotal(radio.value);
        console.log(`Selected option: ${radio.value} Unit(s)`);
    }
}

// Update the total price display
function updateTotal(value) {
    // If no value provided, get the checked radio value
    if (!value) {
        const checkedRadio = document.querySelector('.radio-input:checked');
        value = checkedRadio ? checkedRadio.value : '2';
    }
    
    const price = priceData[value];
    if (price && totalAmountElement) {
        totalAmountElement.textContent = `$${price.current.toFixed(2)} USD`;
    }
}

// Handle select changes (for logging/tracking)
function setupSelectTracking() {
    const selects = document.querySelectorAll('select');
    
    selects.forEach(select => {
        select.addEventListener('change', (e) => {
            const selectType = e.target.classList.contains('select-size') ? 'Size' : 'Color';
            const productRow = e.target.closest('.product-row');
            const productNumber = productRow.querySelector('.product-number') 
                ? productRow.querySelector('.product-number').textContent 
                : '1';
            
            console.log(`Product #${productNumber} - ${selectType}: ${e.target.value}`);
        });

        // Prevent select clicks from triggering radio toggle
        select.addEventListener('click', (e) => {
            e.stopPropagation();
        });
    });
}

// Handle Add to Cart button
function setupAddToCart() {
    const addToCartBtn = document.querySelector('.add-to-cart-btn');
    
    if (addToCartBtn) {
        addToCartBtn.addEventListener('click', handleAddToCart);
    }
}

function handleAddToCart() {
    const checkedRadio = document.querySelector('.radio-input:checked');
    const quantity = checkedRadio ? checkedRadio.value : '2';
    const price = priceData[quantity];
    const expandedOption = document.querySelector('.pricing-option.expanded');
    
    // Get selected options from expanded section
    let selections = {
        quantity: quantity,
        price: price.current,
        total: price.current,
        products: []
    };
    
    if (expandedOption) {
        const sizeSelects = expandedOption.querySelectorAll('.select-size');
        const colorSelects = expandedOption.querySelectorAll('.select-color');
        
        sizeSelects.forEach((sizeSelect, index) => {
            selections.products.push({
                number: index + 1,
                size: sizeSelect.value,
                color: colorSelects[index]?.value || 'Not selected'
            });
        });
    }
    
    console.log('Add to Cart:', selections);
    
    // Visual feedback
    const btn = document.querySelector('.add-to-cart-btn');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<svg class="plus-icon" width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8L6 11L13 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg> Added!';
    btn.style.backgroundColor = '#2ECC71';
    
    setTimeout(() => {
        btn.innerHTML = originalText;
        btn.style.backgroundColor = '';
    }, 2000);
}

// Keyboard navigation enhancement
function setupKeyboardNavigation() {
    // Make labels keyboard accessible
    pricingOptions.forEach((option, index) => {
        option.setAttribute('tabindex', '0');
        
        option.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                const radio = option.querySelector('.radio-input');
                if (radio) {
                    radio.checked = true;
                    
                    // Collapse all, expand this one
                    pricingOptions.forEach(opt => opt.classList.remove('expanded'));
                    option.classList.add('expanded');
                    
                    updateTotal(radio.value);
                }
            }
            
            // Arrow key navigation
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                const direction = e.key === 'ArrowDown' ? 1 : -1;
                const nextIndex = (index + direction + pricingOptions.length) % pricingOptions.length;
                pricingOptions[nextIndex].focus();
            }
        });
    });
}

// Debounce function for performance
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Handle window resize for responsive adjustments
function handleResize() {
    // Recalculate expandable heights if needed
    const expandedOption = document.querySelector('.pricing-option.expanded');
    if (expandedOption) {
        const expandableContent = expandedOption.querySelector('.expandable-options');
        if (expandableContent) {
            // Force reflow for smooth transition
            expandableContent.style.maxHeight = expandableContent.scrollHeight + 'px';
        }
    }
}

// Initialize everything when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        init();
        setupSelectTracking();
        setupAddToCart();
        setupKeyboardNavigation();
        
        // Add resize listener with debounce
        window.addEventListener('resize', debounce(handleResize, 250));
    });
} else {
    // DOM is already loaded
    init();
    setupSelectTracking();
    setupAddToCart();
    setupKeyboardNavigation();
    window.addEventListener('resize', debounce(handleResize, 250));
}

// Export functions for testing (optional)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        handleRadioChange,
        updateTotal,
        handleAddToCart
    };
}