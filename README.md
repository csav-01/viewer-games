# Viewer Games

Viewer Games is a browser-based stream game inspired by elimination-style arena simulators. It is designed for OBS and allows a streamer to place viewers into numbered districts, generate random events, automatically eliminate players, and reveal one action at a time on stream.

## Features

- Up to 12 districts
- One or two viewers per district
- Custom viewer names
- Optional avatar image URLs
- Random normal, danger, and elimination events
- Fully automatic game mode
- Adjustable event speed
- Adjustable elimination frequency
- Manual intervention at any time
- Roster, event, fallen viewers, remaining players, and Victor screens
- Separate private control panel and public OBS overlay
- Automatic saving in the browser

## What You Need

You do **not** need Visual Studio Code or any coding experience.

You only need:

1. A Windows computer
2. Python 3
3. A web browser such as Google Chrome or Microsoft Edge
4. OBS Studio, only if you want to display the game on stream

## Install Python on a New Computer

1. Go to the official Python website.
2. Download the newest Python 3 version for Windows.
3. Open the installer.
4. Before installing, check:

   `Add Python to PATH`

5. Click **Install Now**.
6. Restart the computer after installation if Windows asks you to.

## Download Viewer Games From GitHub

1. Open this GitHub repository.
2. Click the green **Code** button.
3. Click **Download ZIP**.
4. Open the downloaded ZIP file.
5. Extract the folder somewhere easy to find, such as your Desktop.

## Start Viewer Games

### Easiest Method

Double-click:

`start-viewer-games.bat`

A command window will open and start the local server. Your browser will open the control panel automatically.

Keep the command window open while using Viewer Games.

### Manual Method

1. Open the Viewer Games folder.
2. Click the folder address bar.
3. Type:

   `cmd`

4. Press Enter.
5. Run:

   `python -m http.server 8080`

6. Open:

   `http://localhost:8080/index.html`

The OBS overlay is:

`http://localhost:8080/overlay.html`

## Add Viewer Games to OBS

1. Open OBS Studio.
2. In the **Sources** panel, click the `+` button.
3. Select **Browser**.
4. Name it:

   `Viewer Games Overlay`

5. Use this URL:

   `http://localhost:8080/overlay.html`

6. Set the width to:

   `1920`

7. Set the height to:

   `1080`

8. Click **OK**.

Keep the Viewer Games server running while OBS is using the overlay.

## How to Use the Control Panel

1. Enter your game title.
2. Choose the number of districts.
3. Choose one or two players per district.
4. Click **Build Roster**.
5. Enter each viewer's name.
6. Click **Save Setup**.
7. Open the stream overlay.
8. Choose manual mode or automatic mode.

### Automatic Mode

Automatic mode can:

- Generate every event
- Select random viewers
- Select eliminations
- Apply eliminations automatically
- Display each event on the overlay
- Show fallen viewers
- Continue until one Victor remains

### Manual Mode

You can still:

- Generate a normal event
- Generate a danger event
- Generate an elimination event
- Write your own event
- Select a specific viewer to eliminate
- Change a viewer's status
- Force a specific Victor
- Pause automatic mode and intervene

## Saving Your Game

Viewer Games currently saves automatically using your browser's local storage.

This means:

- Refreshing the page should keep your setup
- Closing and reopening the same browser should keep your setup
- Clearing browser data may erase the saved game
- Switching browsers will not transfer the saved game
- Moving to another computer will not transfer the saved game

A future update can add export and import save files.

## Troubleshooting

### The page says 404 Not Found

Make sure the command window was opened inside the same folder that contains:

- `index.html`
- `overlay.html`
- `app.js`
- `overlay.js`
- `styles.css`

Then restart the server.

### Python is not recognized

Python may not have been added to PATH.

Try:

`py -m http.server 8080`

If that also fails, reinstall Python and make sure **Add Python to PATH** is checked.

### Changes are not appearing

Press:

`Ctrl + F5`

This performs a hard refresh and reloads the newest files.

### OBS overlay is blank

Make sure:

- The Python server is still running
- The Browser Source URL is correct
- The URL uses `localhost:8080`
- The overlay page opens normally in your browser

## Stop Viewer Games

Return to the command window and press:

`Ctrl + C`

Then close the command window.

## Project Files

- `index.html` — private control panel
- `overlay.html` — OBS stream overlay
- `styles.css` — visual design
- `app.js` — game logic and controls
- `overlay.js` — overlay display logic
- `start-viewer-games.bat` — Windows launcher

## Current Status

This is an early prototype. Save-file exporting, Twitch login, sound effects, event history, and a standalone `.exe` version are planned future improvements.
