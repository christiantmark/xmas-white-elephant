# Xmas White Elephant Meal Spinner

A simple GitHub Pages website for choosing holiday food with a slot-machine spinner.

## Features

- First page: an original pixel-art Christmas village with a friendly guide
- Use the arrow keys or hold the on-screen directional buttons to walk right to the spinner
- Walk up to the sign (or tap its label) to find the cabin's four-digit passcode. Enter it at the cabin door to explore the cozy room and search the trash can for a key
- The key unlocks one redeemable bonus spin on the regular spinner, saved in the same browser; regular spins remain unlimited
- The spinner page has a one-reel main-course slot spin
- After first spin: cartoon host asks if the player is feeling risky
- If yes: link to a second page for a 3-reel risk spin
- Risk spin outcome is 50/50:
  - **Full course** (an appetizer, main, and dessert of your choice)
  - **Nothing**
- Celebration confetti on full-course wins
- Built-in retro sound effects (always on)
- Visual picture grid of all possible main-course picks

## Files

- `index.html`, `entrance.css`, and `entrance.js` - interactive village entrance
- `cabin.html`, `cabin.css`, and `cabin.js` - walkable cabin interior with proximity interactions and a hidden key
- `spinner.html` - main-course slot machine
- `styles.css` - styling
- `script.js` - first-page one-reel logic and host interaction
- `risky.html` - second-page risk room
- `risky.js` - 3-reel risk spin logic
- `assets/meals/` - reusable meal illustrations for both pages
- `assets/meals.js` - maps meal names to illustration paths

## Run on localhost

From this folder, run:

`python3 -m http.server 4173`

Then open:

`http://localhost:4173`

## Publish on GitHub Pages (no domain needed)

1. Push this folder to a GitHub repository.
2. In GitHub, open **Settings -> Pages**.
3. Under **Build and deployment**, choose:
   - **Source**: Deploy from a branch
   - **Branch**: `main` (or your default branch)
   - **Folder**: `/ (root)`
4. Click **Save**.
5. Wait for the Pages URL to appear.

Your free URL will look like:

`https://<your-username>.github.io/<repo-name>/`
