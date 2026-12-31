require("dotenv").config();

const express = require("express");
const webpush = require("web-push");
const mongoose = require("mongoose");
const path = require("path");
const cron = require("node-cron");

const app = express();

app.use(express.json());
app.use(express.static(__dirname));

// MongoDB Schema
const dataSchema = new mongoose.Schema({
    foods: {
        type: [mongoose.Schema.Types.Mixed],
        default: []
    },
    subscriptions: {
        type: [mongoose.Schema.Types.Mixed],
        default: []
    },
    sentReminders: {
        type: [String],
        default: []
    }
});

const FreshTrackData = mongoose.model("FreshTrackData", dataSchema);

// Get database data
async function getData() {
    let data = await FreshTrackData.findOne();

    if (!data) {
        data = await FreshTrackData.create({
            foods: [],
            subscriptions: [],
            sentReminders: []
        });
    }

    return data;
}

// VAPID configuration
webpush.setVapidDetails(
    "mailto:example@example.com",
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
);

// Public key
app.get("/vapidPublicKey", function(req, res) {
    res.json({
        publicKey: process.env.VAPID_PUBLIC_KEY
    });
});

// Get foods
app.get("/api/foods", async function(req, res) {
    try {
        const data = await getData();
        res.json(data.foods);
    } catch (error) {
        res.status(500).json({ message: "Could not load foods" });
    }
});

// Save foods
app.post("/api/foods", async function(req, res) {
    try {
        if (!Array.isArray(req.body)) {
            return res.status(400).json({
                message: "Invalid food data"
            });
        }

        const data = await getData();
        data.foods = req.body;
        await data.save();

        res.json({
            message: "Food items saved successfully!"
        });
    } catch (error) {
        res.status(500).json({ message: "Could not save foods" });
    }
});

// Save push subscription
app.post("/subscribe", async function(req, res) {
    try {
        const data = await getData();
        const subscription = req.body;

        const exists = data.subscriptions.some(
            item => item.endpoint === subscription.endpoint
        );

        if (!exists) {
            data.subscriptions.push(subscription);
            await data.save();
        }

        res.status(201).json({
            message: "Subscription saved successfully!"
        });
    } catch (error) {
        res.status(500).json({ message: "Subscription could not be saved" });
    }
});

// Send push notification
async function sendPush(subscription, payload) {
    try {
        await webpush.sendNotification(subscription, payload);
        return true;
    } catch (error) {
        console.log("Push error:", error.message);
        return false;
    }
}

// Test notification
app.post("/send-test", async function(req, res) {
    try {
        const data = await getData();

        const payload = JSON.stringify({
            title: "FreshTrack 🌿",
            body: "Your push notification is working!"
        });

        let sent = 0;

        for (const subscription of data.subscriptions) {
            if (await sendPush(subscription, payload)) {
                sent++;
            }
        }

        res.json({
            message: "Test notification completed!",
            sent: sent
        });
    } catch (error) {
        res.status(500).json({ message: "Test notification failed" });
    }
});

// Check expiry
async function checkExpiry() {
    console.log("Checking food expiry dates...");

    const data = await getData();

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (const food of data.foods) {
        const expiry = new Date(food.expiry + "T00:00:00");

        const daysLeft = Math.round(
            (expiry - today) / (1000 * 60 * 60 * 24)
        );

        if (daysLeft !== 0 && daysLeft !== 1) {
            continue;
        }

        const reminderId =
            `${food.name}-${food.category}-${food.expiry}`;

        if (data.sentReminders.includes(reminderId)) {
            continue;
        }

        const message = daysLeft === 0
            ? `${food.name} expires today!`
            : `${food.name} expires tomorrow!`;

        const payload = JSON.stringify({
            title: "FreshTrack Expiry Reminder 🌿",
            body: message
        });

        let sent = false;

        for (const subscription of data.subscriptions) {
            if (await sendPush(subscription, payload)) {
                sent = true;
            }
        }

        if (sent) {
            data.sentReminders.push(reminderId);
        }
    }

    await data.save();
}

// Manual expiry check
app.post("/check-expiry-now", async function(req, res) {
    try {
        await checkExpiry();
        res.json({ message: "Expiry check completed!" });
    } catch (error) {
        res.status(500).json({ message: "Expiry check failed" });
    }
});

// Automatic daily check at 9 AM
cron.schedule("0 9 * * *", checkExpiry, {
    timezone: "Asia/Kolkata"
});

// Homepage
app.get("/", function(req, res) {
    res.sendFile(path.join(__dirname, "index.html"));
});

// Connect MongoDB and start server
mongoose.connect(process.env.MONGODB_URI)
    .then(function() {
        console.log("MongoDB Connected Successfully!");

        const PORT = process.env.PORT || 3000;

        app.listen(PORT, function() {
            console.log(`FreshTrack running on port ${PORT}`);
        });
    })
    .catch(function(error) {
        console.error("MongoDB Connection Error:", error.message);
    });