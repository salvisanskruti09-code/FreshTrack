

// 1. Get HTML elements

const foodName = document.getElementById("foodName");
const foodCategory = document.getElementById("foodCategory");
const expiryDate = document.getElementById("expiryDate");

const addFoodBtn = document.getElementById("addFoodBtn");
const searchFood = document.getElementById("searchFood");
const filterCategory = document.getElementById("filterCategory");
const foodList = document.getElementById("foodList");

// 2. Create an empty food list

// Load food items from backend

let foods = [];

async function loadFoods() {

    try {

        const response = await fetch("/api/foods");

        foods = await response.json();

        displayFoods();

    } catch (error) {

        console.error("Error loading foods:", error);

    }

}
// Save food items to backend

async function saveFoods() {

    try {

        const response = await fetch("/api/foods", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(foods)
        });

        if (!response.ok) {
            throw new Error("Could not save food items");
        }

        console.log("Food items saved successfully!");

    } catch (error) {

        console.error("Error saving foods:", error);
        alert("Could not save food items. Please try again.");

    }

}

// 3. Add Food Button Functionality

addFoodBtn.addEventListener("click", function() {

    const name = foodName.value.trim();
    const category = foodCategory.value;
    const date = expiryDate.value;

    // Check empty fields

    if (name === "" || category === "" || date === "") {
        alert("Please fill all the details!");
        return;
    }

    // Create food object

    const food = {
        name: name,
        category: category,
        expiry: date
    };

    // Add food to list

    foods.push(food);

    saveFoods();

    // Clear input fields

    foodName.value = "";
    foodCategory.value = "";
    expiryDate.value = "";

    // Display food items

    displayFoods();

});

// 4. Display Food Items


// 4. Display Food Items

function displayFoods() {

    foodList.innerHTML = "";

    const searchText = searchFood.value.toLowerCase();
    const selectedCategory = filterCategory.value;

    const filteredFoods = foods.filter(function(food) {

        const matchesSearch = food.name.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "" || food.category === selectedCategory;

        return matchesSearch && matchesCategory;

    });

    if (filteredFoods.length === 0) {
        foodList.innerHTML = "<p>No food items found.</p>";
        updateSummary();
        return;
    }

    filteredFoods.forEach(function(food) {

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const expiry = new Date(food.expiry + "T00:00:00");

        const daysLeft = Math.round(
            (expiry - today) / (1000 * 60 * 60 * 24)
        );
        let daysMessage;

if (daysLeft < 0) {
    daysMessage = `Expired ${Math.abs(daysLeft)} days ago`;
}
else if (daysLeft === 0) {
    daysMessage = "Expires Today!";
}
else {
    daysMessage = `${daysLeft} days remaining`;
}

        let status;
        let statusClass;

        if (daysLeft < 0) {
            status = "Expired";
            statusClass = "expired";
        }
        else if (daysLeft <= 3) {
            status = "Expiring Soon";
            statusClass = "expiring";
        }
        else {
            status = "Safe";
            statusClass = "safe";
        }

        const item = document.createElement("div");
        item.className = "food-item";

      item.innerHTML = `
    <h3>${food.name}</h3>
    <p>Category: ${food.category}</p>
    <p>Expiry Date: ${food.expiry}</p>
    <p> ${daysMessage}</p>
    <p class="status ${statusClass}">Status: ${status}</p>
`;

        const deleteBtn = document.createElement("button");

        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";

        deleteBtn.addEventListener("click", function() {

            const originalIndex = foods.indexOf(food);

            foods.splice(originalIndex, 1);

           saveFoods();

            displayFoods();

        });

        item.appendChild(deleteBtn);
        // Edit Button

const editBtn = document.createElement("button");

editBtn.textContent = "Edit";
editBtn.className = "edit-btn";

editBtn.addEventListener("click", function() {

    const newName = prompt("Enter new food name:", food.name);

    if (newName === null || newName.trim() === "") {
        return;
    }

    const newCategory = prompt(
        "Enter category (Dairy, Fruits, Vegetables, Snacks, Other):",
        food.category
    );

    if (newCategory === null) {
        return;
    }

    const validCategories = [
        "Dairy", "Fruits", "Vegetables", "Snacks", "Other"
    ];

    if (!validCategories.includes(newCategory.trim())) {
        alert("Please enter a valid category!");
        return;
    }

    const newExpiry = prompt(
        "Enter new expiry date (YYYY-MM-DD):",
        food.expiry
    );

    if (newExpiry === null || !/^\d{4}-\d{2}-\d{2}$/.test(newExpiry)) {
        alert("Please enter date in YYYY-MM-DD format!");
        return;
    }

    food.name = newName.trim();
    food.category = newCategory.trim();
    food.expiry = newExpiry;

    saveFoods();

    displayFoods();

});

item.appendChild(editBtn);
        foodList.appendChild(item);

    });

    updateSummary();

}


// 5. Update Dashboard Numbers

function updateSummary() {

    document.getElementById("totalItems").textContent = foods.length;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let expiring = 0;
    let expired = 0;

    foods.forEach(function(food) {

        const expiry = new Date(food.expiry + "T00:00:00");

        const daysLeft = Math.round(
            (expiry - today) / (1000 * 60 * 60 * 24)
        );

        if (daysLeft < 0) {
            expired++;
        }
        else if (daysLeft <= 3) {
            expiring++;
        }

    });

    document.getElementById("expiringItems").textContent = expiring;

    document.getElementById("expiredItems").textContent = expired;

}
// Food Expiry Alert System

function showExpiryAlerts() {

    const alertList = document.getElementById("alertList");

    alertList.innerHTML = "";

    const alertFoods = foods.filter(function(food) {

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const expiry = new Date(food.expiry + "T00:00:00");

        const daysLeft = Math.round(
            (expiry - today) / (1000 * 60 * 60 * 24)
        );

        return daysLeft <= 3;

    });

    if (alertFoods.length === 0) {
        alertList.innerHTML = "<p>No expiry alerts right now!</p>";
        return;
    }

    alertFoods.forEach(function(food) {

        const expiry = new Date(food.expiry + "T00:00:00");

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const daysLeft = Math.round(
            (expiry - today) / (1000 * 60 * 60 * 24)
        );

        const message = daysLeft < 0
            ? `${food.name} has expired!`
            : daysLeft === 0
            ? `${food.name} expires today!`
            : `${food.name} expires in ${daysLeft} days!`;

        const alertItem = document.createElement("p");

        alertItem.textContent = "⚠️ " + message;

        alertList.appendChild(alertItem);

    });

}
searchFood.addEventListener("input", displayFoods);

filterCategory.addEventListener("change", displayFoods);
loadFoods();
updateSummary();
showExpiryAlerts();
// Browser Notification Permission


// Convert Public Key into browser format

function urlBase64ToUint8Array(base64String) {

    const padding = "=".repeat((4 - base64String.length % 4) % 4);

    const base64 = (base64String + padding)
        .replace(/-/g, "+")
        .replace(/_/g, "/");

    const rawData = window.atob(base64);

    return Uint8Array.from(
        [...rawData].map(char => char.charCodeAt(0))
    );
}


// Enable Push Notifications

const notificationBtn = document.getElementById("enableNotifications");

notificationBtn.addEventListener("click", async function() {

    try {

        if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
            alert("Push notifications are not supported by this browser.");
            return;
        }

        const permission = await Notification.requestPermission();

        if (permission !== "granted") {
            alert("Please allow notifications.");
            return;
        }

        // Register Service Worker
        const registration = await navigator.serviceWorker.register("/sw.js");

        // Get Public Key
        const response = await fetch("/vapidPublicKey");
        const data = await response.json();

        const applicationServerKey = urlBase64ToUint8Array(data.publicKey);

        // Create Push Subscription
        let subscription = await registration.pushManager.getSubscription();

        if (!subscription) {
            subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: applicationServerKey
            });
        }

        // Send Subscription to Backend
        const saveResponse = await fetch("/subscribe", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(subscription)
        });

        if (!saveResponse.ok) {
            throw new Error("Subscription could not be saved.");
        }

        alert("FreshTrack Push Notifications Enabled Successfully! 🌿");

    } catch (error) {

        console.error("Notification Error:", error);
        alert("Something went wrong. Check the browser console.");

    }

});
