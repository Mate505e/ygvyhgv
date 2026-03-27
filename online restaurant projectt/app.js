var API_URL = 'https://restaurant.stepprojects.ge/api/Products/GetAll';
var CAT_URL = 'https://restaurant.stepprojects.ge/api/Categories/GetAll';

var allProducts = [];
var cart = [];
var currentCategory = 'all';

document.addEventListener('DOMContentLoaded', function() {
    checkUserLogin();
    getCategories(); 
    getProducts();   
});


function checkUserLogin() {
    var userEmail = localStorage.getItem('my_user_email');
    var guestDiv = document.getElementById('guest-buttons');
    var userDiv = document.getElementById('user-profile');
    var nameSpan = document.getElementById('user-name');

    if (userEmail) {
        guestDiv.classList.add('hidden');
        userDiv.classList.remove('hidden');
        
        var namePart = userEmail.split('@')[0];
        nameSpan.innerText = namePart; 
    } else {
        guestDiv.classList.remove('hidden');
        userDiv.classList.add('hidden');
    }
}

function loginUser(e) {
    e.preventDefault(); 
    var email = document.getElementById('login-email').value;
    
    if (email) {
        localStorage.setItem('my_user_email', email);
        closeAllModals();
        checkUserLogin();
    }
}

function registerUser(e) {
    e.preventDefault();
    var email = document.getElementById('reg-email').value;
    
    if (email) {
        localStorage.setItem('my_user_email', email);
        alert("registered succesfully!");
        closeAllModals();
        checkUserLogin();
    }
}

function logout() {
    var confirmLogout = confirm("are you sure that you want to log out?");
    if (confirmLogout) {
        localStorage.removeItem('my_user_email');
        checkUserLogin();
    }
}


async function getCategories() {
    try {
        var response = await fetch(CAT_URL);
        var categories = await response.json();
        
        var container = document.getElementById('categories-container');
        

        categories.forEach(function(cat) {
            var span = document.createElement('span');
            span.classList.add('category');
            span.innerText = cat.name;
            span.onclick = function() {
                chooseCategory(cat.id, span);
            };
            container.appendChild(span);
        });
    } catch (error) {
        console.log("error in categories:", error);
    }
}

async function getProducts() {
    try {
        var response = await fetch(API_URL);
        allProducts = await response.json();
        console.log("products have been loaded:", allProducts.length);
        showProducts(allProducts);
    } catch (error) {
        document.getElementById('products-list').innerHTML = '<p>connecting to server has failed.</p>';
    }
}


function showProducts(items) {
    var container = document.getElementById('products-list');
    container.innerHTML = ''; 

    if (items.length === 0) {
        container.innerHTML = '<p style="text-align:center; width:100%;">no such product found.</p>';
        return;
    }

    for (var i = 0; i < items.length; i++) {
        var item = items[i];
        
        var card = document.createElement('div');
        card.className = 'card';
        
        var imgSrc = item.image;
        if (!imgSrc) {
            imgSrc = 'https://via.placeholder.com/300';
        }

        var nutText = item.nuts ? 'Nuts' : 'No Nuts';
        var vegText = item.vegeterian ? 'Veg' : 'Meat';

        card.innerHTML = `
        <div class="card"> 
            <img src="${item.image}" alt=""> 
            <h2>${item.name}</h2> 
            <p>Spiciness: ${item.spiciness}</p> 
            <div class="info"> 
                <p>Nuts: ${item.nuts ? '<i class="fa-solid fa-check"></i>' : '<i class="fa-solid fa-x"></i>'}</p> 
                <p>Vegeterian:  ${item.vegeterian ? '<i class="fa-solid fa-check"></i>' : '<i class="fa-solid fa-x"></i>'}</p> 
                
            </div> 
            <div class="price">
                <h2> ${item.price}$ </h2>
                <button onclick="addToCart(${item.id})">Add To Cart</button>   
            </div>
        </div>
        `;
        
        container.appendChild(card);
    }
}


function chooseCategory(id, element) {
    currentCategory = id;
    
    var allCats = document.querySelectorAll('.category');
    allCats.forEach(function(c) {
        c.classList.remove('active');
    });
    element.classList.add('active');

    applyFilters();
}

document.getElementById('spice-range').addEventListener('input', function(e) {
    document.getElementById('spice-value').innerText = e.target.value;
});

function applyFilters() {
    var maxSpice = document.getElementById('spice-range').value;
    var noNuts = document.getElementById('check-nuts').checked;
    var onlyVeg = document.getElementById('check-veg').checked;

    var filteredList = allProducts.filter(function(product) {

        var catMatch = false;
        if (currentCategory === 'all') {
            catMatch = true;
        } else if (product.categoryId == currentCategory) {
            catMatch = true;
        }

        var spiceMatch = product.spiciness <= maxSpice;

        var nutMatch = true;
        if (noNuts && product.nuts) {
            nutMatch = false;
        }
        var vegMatch = true;
        if (onlyVeg && !product.vegeterian) {
            vegMatch = false;
        }

        return catMatch && spiceMatch && nutMatch && vegMatch;
    });

    showProducts(filteredList);
}

function resetAll() {
    document.getElementById('spice-range').value = 4;
    document.getElementById('spice-value').innerText = "Not Chosen";
    document.getElementById('check-nuts').checked = false;
    document.getElementById('check-veg').checked = false;
    
   
    var allBtn = document.querySelector('.category'); 
    chooseCategory('all', allBtn);
}

function addToCart(id) {
    var product = allProducts.find(function(p) {
        return p.id === id;
    });

    var existItem = cart.find(function(item) {
        return item.id === id;
    });

    if (existItem) {
        existItem.qty++;
    } else {
        var newItem = { ...product, qty: 1 };
        cart.push(newItem);
    }
    
    updateCartHTML();
    alert(product.name + " Added to Cart!");
}

function updateCartHTML() {
    var totalCount = 0;
    cart.forEach(function(item) {
        totalCount += item.qty;
    });
    document.getElementById('cart-count').innerText = totalCount;

    var container = document.getElementById('cart-content');
    container.innerHTML = '';
    
    var totalPrice = 0;

    if (cart.length === 0) {
        container.innerHTML = '<p>Cart is empty</p>';
    }

    cart.forEach(function(item, index) {
        totalPrice += item.price * item.qty;
        
        var div = document.createElement('div');
        div.style.borderBottom = "1px solid #eee";
        div.style.padding = "10px 0";
        div.style.display = "flex";
        div.style.justifyContent = "space-between";
        
        div.innerHTML = `
            <div>
                <b>${item.name}</b><br>
                $${item.price} x ${item.qty}
            </div>
            <button onclick="deleteItem(${index})" style="color:red; background:none; border:none; cursor:pointer;">Remove</button>
        `;
        container.appendChild(div);
    });

    document.getElementById('total-price').innerText = totalPrice.toFixed(2);
}

function deleteItem(index) {
    cart.splice(index, 1);
    updateCartHTML();
}


function toggleCart() {
    var modal = document.getElementById('cart-modal');
    modal.classList.toggle('hidden');
}

function openModal(id) {
    var modal = document.getElementById(id);
    modal.classList.remove('hidden');
}

function closeAllModals() {
    var modals = document.querySelectorAll('.modal-overlay');
    modals.forEach(function(m) {
        m.classList.add('hidden');
    });
}

    
