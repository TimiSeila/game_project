# Diastais

# Game idea & Objective
- The game idea is a Co-op 2D platformer puzzle game. The players are set to play black and white versions of the same character respectively. For example, a level may have a puzzle only the white character can solve, and during this the black player is unplayable. It is when the white character solves their puzzle that the player state changes and is the black player's turn to solve their respective puzzle to progress through the level. 

# Main features and functionality
- Core features
    - 8x player binds => player 1: WAD & E; player 2: ArrowUp, ArrowLeft, ArrowRight, Enter
    - Player respawn mechanism with location.reload();
    - 64Hz TickRate = effectively means frames & events are updated 64 times per second
    - Simulated gravity along the y-axis, when the player is not colliding with the ground, vertical velocity increases each frame (moving downward, since canvas y-coordinates are inverted) capped at 12m/s
    - Player interactive puzzles
    - A backend that stores level layouts
    - Level Cutscenes

- Extra:
    - 2500+ Lines of beautiful JSON (credits Gabriel)

# Team members
1. SaintHelios
2. TimiSeila
3. GabrielAmose
4. xtofuub
5. Roopeia

# Technologies used
1. HTML & Canvas; Rendering player objects & map.
2. Flask for the backend
3. CSS for styling
4. Vanilla JS, handles everything client-side. Also used in API communication with the Flask backend.
5. Data storage; via JSON hosted on the backend (or rather, render.com)

# Instructions for running the application
**Note that the frontend has hardcoded the backend endpoint hosted on render. If you want to alter something on the backend, you'll have to alter `$API_BASE_URL` in [api.js](frontend/api.js)**
1. Play on https://dll.fi

2. Run it locally:
    1. ```git clone https://github.com/TimiSeila/game_project.git```
    2. ```cd game_project```
    3. ```pip install -r backend/requirements.txt```
    4. ```cd game_project/frontend```
    5. ```python -m http.server 5500``` and open http://localhost:5500 (can also use vscode's liveserver)

# Work division 
1. TimiSeila; Game & Player class; Player movement & mechanics; API & Backend; Drawing the Cutscenes.
2. GabrielAmose; Player movement & mechanics; Player state toggling; Landing page HTML & CSS.
3. SaintHelios; Tick System; Player movement & mechanics; ; Sprites & Textures; Code documentation.
4. Roopeia; Player animations; Cutscene Logic; Emotional support.
5. xTofuub; HTML & CSS for other pages; Door logic; Sprites & Textures. 