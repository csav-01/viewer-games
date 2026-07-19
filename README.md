# Tromodis Viewer Games

A browser-based Twitch Viewer Games system built for OBS. Control the game through the Admin Panel while displaying the Overlay to your viewers.

---

# Requirements

- Windows 10 / 11
- OBS Studio
- Google Chrome, Microsoft Edge, or another modern browser

---

# Installation

## 1. Download

Download or clone this repository.

```bash
git clone https://github.com/YOUR_USERNAME/tromodis-viewer-games.git
```

or download the ZIP from GitHub and extract it.

---

## 2. Launch

Simply double-click:

```
Start Viewer Games.bat
```

The launcher will automatically:

- Start the local web server
- Open the Admin Panel
- Open the Overlay
- Display the local URLs

No command line setup is required.

---

# OBS Setup

Create a new **Browser Source**.

Use the Overlay URL shown in the launcher window.

Example:

```
http://localhost:8000/overlay.html
```

Recommended Browser Source settings:

- Width: **1920**
- Height: **1080**

Enable:

- ✔ Refresh browser when scene becomes active

---

# Using Viewer Games

The Admin Panel controls everything displayed on the overlay.

Available scenes include:

- Title Screen
- Roster
- Districts
- Arena
- Fallen
- Victor

Changes made in the Admin Panel update the overlay in real time.

---

# Features

- Animated title screen
- Custom Tromodis branding
- Branded loading screen
- Fallen viewer tracker
- Scrollable fallen viewer list
- Victor presentation
- OBS Browser Source compatible
- Responsive UI

---

# Updating

Replace your project files with the latest release.

If upgrading from an older version, back up any custom assets or configuration files before replacing them.

---

# Troubleshooting

### The launcher closes immediately

Make sure all project files remain inside the extracted folder and that no files have been moved.

---

### The overlay is blank

Verify that the launcher is still running and use the Overlay URL shown in the launcher window.

---

### Browser Source isn't updating

Refresh the Browser Source in OBS or enable:

```
Refresh browser when scene becomes active
```

---

# Project Structure

```
viewer-games/
│
├── Start Viewer Games.bat
├── admin.html
├── overlay.html
├── assets/
├── css/
├── js/
└── README.md
```

---

# Current Version

**V11.1**

---

# Changelog

## V11.1

- Added branded loading screen
- Added favicon
- Improved title screen
- Improved Victor screen
- Added scrollable Fallen Viewer list
- UI polish and bug fixes

---

Created by **csav-01**