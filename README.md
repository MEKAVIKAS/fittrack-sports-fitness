# FitTrack. 🏃‍♂️💨
### Premium Sports & Fitness Activity Explorer

FitTrack is a modern, high-performance web application designed for fitness enthusiasts to explore exercises, target specific muscles, and build custom workout routines. Powered by the Exercise API from API Ninjas, it provides a seamless and interactive experience with advanced features like real-time search, offline support, and infinite scrolling.

## 🚀 Key Features

-   **Real-time Exploration**: Search and filter through hundreds of exercises by name, muscle group, or difficulty.
-   **Interactive Dashboard**: A premium, responsive grid layout with glassmorphism effects.
-   **Dark Mode**: A sleek, system-aware dark theme that persists across sessions.
-   **Detailed Insights**: Deep dives into exercise instructions and equipment requirements via custom modals.
-   **Personalized Favorites**: Save your preferred exercises to your local collection.
-   **Infinite Scroll**: Smooth, continuous content loading for an uninterrupted browsing experience.
-   **Progressive Web App (PWA)**: Installable on your device with offline support for browsing saved exercises.
-   **Performance Optimized**: Implements debouncing and throttling for peak responsiveness.

## 🛠️ Tech Stack

-   **Core**: HTML5, Vanilla JavaScript (ES6+), CSS3
-   **Build Tool**: [Vite](https://vitejs.dev/)
-   **API**: [Exercise API (API Ninjas)](https://api-ninjas.com/api/exercises)
-   **Icons**: FontAwesome 6
-   **Fonts**: Outfit (Google Fonts)

## 📦 Installation & Setup

1.  **Clone the Repository**:
    ```bash
    git clone https://github.com/your-username/fittrack-sports-fitness.git
    cd fittrack-sports-fitness
    ```

2.  **Install Dependencies**:
    ```bash
    npm install
    ```

3.  **Configure API Key**:
    Open `script.js` and replace the `API_KEY` constant with your personal key from API Ninjas.

4.  **Run Locally**:
    ```bash
    npm run dev
    ```

## 🌐 Deployment

This project is optimized for deployment on modern platforms:

-   **Vercel/Netlify**: Connect your repository and it will automatically detect the Vite configuration.
-   **Manual Build**:
    ```bash
    npm run build
    ```
    Deploy the contents of the `dist` folder to any static hosting provider.

## 📄 License & Credits

-   **API Data**: Provided by [API Ninjas](https://api-ninjas.com/).
-   **Icons**: [FontAwesome](https://fontawesome.com/).
-   **Design**: Crafted with ❤️ for professional fitness tracking.

---
*Created as part of the Final Project Submission - Milestone 4.*
