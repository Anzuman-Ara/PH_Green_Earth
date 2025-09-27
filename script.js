const categoryList = document.getElementById('category-list');
const treeContainer = document.getElementById('tree-container');
const loadingSpinner = document.getElementById('loading-spinner');
const errorMessageDiv = document.getElementById('error-message');
const cartList = document.getElementById('cart-list');
const cartTotal = document.getElementById('cart-total');
const plantModal = document.getElementById('plant_modal');
const modalContent = document.getElementById('modal-content');

let cartItems = [];
let total = 0;
let allPlants = [];
let currentlyDisplayedPlants = [];
let currentPage = 0;
const plantsPerPage = 6; // We will store all plants here to avoid repeated fetching

// Function to show/hide loading spinner and clear messages
const toggleSpinner = (show) => {
    loadingSpinner.classList.toggle('hidden', !show);
    if (show) {
        errorMessageDiv.classList.add('hidden');
    }
};

// Function to show an error message
const showErrorMessage = (message) => {
    errorMessageDiv.innerText = message;
    errorMessageDiv.classList.remove('hidden');
};




// Function to fetch all plants from the working API endpoint and display them
const fetchAllPlants = async () => {
    toggleSpinner(true);
    try {
        const response = await fetch('https://openapi.programming-hero.com/api/plants');
        if (!response.ok) {
            throw new Error('Failed to fetch plants data.');
        }
        const data = await response.json();
        if (data.status && data.plants) {
            allPlants = data.plants;
            // Dynamically get categories from the allPlants data
            const uniqueCategories = [...new Set(allPlants.map(plant => plant.category))];
            displayCategories(uniqueCategories);
            // Initially display all plants
            filterPlantsByCategory('All trees', document.getElementById('all-trees-btn'));
        } else {
            showErrorMessage('No plants data found. The API might be down or returning an empty response.');
        }
    } catch (error) {
        console.error('Error fetching plants:', error);
        showErrorMessage('Error loading plants. Please check your internet connection or try again later.');
    } finally {
        toggleSpinner(false);
    }
};

// Function to display categories from the fetched data
const displayCategories = (categories) => {
    categoryList.innerHTML = '';

    // Add the "All trees" button
    const allTreesLi = document.createElement('li');
    allTreesLi.innerHTML = `<button id="all-trees-btn" class="btn btn-block btn-ghost text-lg text-left" onclick="filterPlantsByCategory('All trees', this)">All trees</button>`;
    categoryList.appendChild(allTreesLi);

    categories.forEach(category => {
        const li = document.createElement('li');
        li.innerHTML = `
            <button class="btn btn-block btn-ghost text-lg text-left" onclick="filterPlantsByCategory('${category}', this)">
                ${category}
            </button>
        `;
        categoryList.appendChild(li);
    });
};

// Function to filter plants based on category
const filterPlantsByCategory = (category, button) => {
    // Reset active button state
    document.querySelectorAll('#category-list button').forEach(btn => btn.classList.remove('btn-active'));
    // Set active button state
    if (button) {
        button.classList.add('btn-active');
    }

    if (category === 'All trees') {
        currentlyDisplayedPlants = allPlants;
    } else {
        currentlyDisplayedPlants = allPlants.filter(plant => plant.category === category);
    }

    // Reset and display initial plants
    currentPage = 0;
    treeContainer.innerHTML = '';
    showMorePlants();
};


// Function to display the next batch of plants
const showMorePlants = () => {
    const startIndex = currentPage * plantsPerPage;
    const endIndex = startIndex + plantsPerPage;
    const plantsToShow = currentlyDisplayedPlants.slice(startIndex, endIndex);

    displayTrees(plantsToShow);

    currentPage++;
    const moreButtonContainer = document.getElementById('more-button-container');
    if (endIndex >= currentlyDisplayedPlants.length) {
        moreButtonContainer.classList.add('hidden');
    } else {
        moreButtonContainer.classList.remove('hidden');
    }
};

// Function to display tree cards
const displayTrees = (trees) => {
    
    trees.forEach(tree => {
        const card = document.createElement('div');
        card.className = 'card bg-base-100 shadow-xl';
        card.innerHTML = `
            <figure><img src="${tree.image}" alt="${tree.name}" class="w-full h-40 object-cover" /></figure>
            <div class="card-body p-4">
                <h2 class="card-title cursor-pointer hover:underline" onclick="showPlantDetails(${tree.id})">${tree.name}</h2>
                <p class="text-sm">${tree.description.slice(0, 100)}...</p>
                <div class="flex justify-between items-center mt-2">
                    <div class="badge light-green-badge mt-1">${tree.category}</div>
                    <span class="font-bold text-xl mt-1">৳${tree.price}</span>
                </div>
                <div class="card-actions justify-end mt-2">
                    <button class="btn-sm btn-primary bg-[#215E39] text-white border-none hover:bg-[#1E4D31]" onclick="addToCart(${tree.id}, '${tree.name}', ${tree.price})">Add to Cart</button>
                </div>
            </div>
        `;
        treeContainer.appendChild(card);
    });
};

// Function to show plant details in modal
const showPlantDetails = (id) => {
    const plant = allPlants.find(p => p.id === id);
    if (!plant) {
        console.error('Plant details not found for ID:', id);
        return;
    }
    modalContent.innerHTML = `
        <h3 class="font-bold text-2xl">${plant.name}</h3>
        <img src="${plant.image}" alt="${plant.name}" class="my-4 rounded-lg w-full">
        <p class="py-4">${plant.description}</p>
        <p><strong class="font-semibold">Category:</strong> <span>${plant.category}</span></p>
        <p><strong class="font-semibold">Price:</strong> <span>৳${plant.price}</span></p>
    `;
    plantModal.showModal();
};

// Function to add a plant to the cart
const addToCart = (id, name, price) => {
    const existingItem = cartItems.find(item => item.id === id);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cartItems.push({ id, name, price, quantity: 1 });
    }
    updateCart();
};

// Function to remove a plant from the cart
const removeFromCart = (id) => {
    cartItems = cartItems.filter(item => item.id !== id);
    updateCart();
};

// Function to update the cart display and total price
const updateCart = () => {
    cartList.innerHTML = '';
    total = 0;
    cartItems.forEach(item => {
        total += item.price * item.quantity;
        const li = document.createElement('li');
        li.className = 'flex justify-between items-center';
        li.innerHTML = `
            <span>${item.name} (x${item.quantity})</span>
            <div class="flex items-center gap-2">
                <span>৳${item.price * item.quantity}</span>
                <button class="text-red-500 font-bold hover:text-red-700" onclick="removeFromCart(${item.id})">❌</button>
            </div>
        `;
        cartList.appendChild(li);
    });
    cartTotal.innerText = `৳${total.toFixed(2)}`;
};


// Event listener for the "More" button
document.getElementById('show-more-btn').addEventListener('click', showMorePlants);

// Initial data fetch on page load
document.addEventListener('DOMContentLoaded', fetchAllPlants);
