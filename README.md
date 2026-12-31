# 🌿 FreshTrack – Food Expiry Analyzer & Alert System

**Track Your Food. Reduce Food Waste. Stay Fresh!**

## 📌 About the Project

FreshTrack is a web-based food expiry management system designed to help users track food items, monitor expiry dates, and receive timely notifications before food expires.

It helps users manage food efficiently and reduce unnecessary food wastage.

## ✨ Features

- Add, edit, and delete food items.
- Track food expiry dates.
- View Safe, Expiring Soon, and Expired status.
- Search food items.
- Filter items by category.
- Receive browser push notifications.
- Automatic expiry reminders.
- Store food records in MongoDB.
- Responsive design for desktop and mobile devices.

## 🛠️ Technologies Used

- HTML
- CSS
- JavaScript
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- Web Push API
- Node-Cron

## ⚙️ Project Setup

1. Clone this repository.
2. Install dependencies using `npm install`.
3. Create a `.env` file.
4. Add the required environment variables:

```env
MONGODB_URI=ur_mongodb_connection_string
VAPID_PUBLIC_KEY=your_public_key
VAPID_PRIVATE_KEY=your_private_key
```

5. Start the server:

```bash
node server.js
```

6. Open `http://localhost:3000` in your browser.

## 🌐 Live Demo

[Open FreshTrack Website](https://freshtrack-2klg.onrender.com)

## 🚀 Future Improvements

- User authentication and personal accounts.
- Food consumption analytics.
- Improved notification scheduling.
- Barcode scanning for food products.
- Enhanced dashboard and reporting.

## 👩‍💻 Project Status

Developed as a beginner web development project and continuously improving with new features.

**FreshTrack – Making Food Management Smarter! 🌿**