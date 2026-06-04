1. You are an expert game developer. Which one is the best framework/library for HTML5/CSS/Javascript browser platform game about war airplanes with weapons?

2. You are an expert game developer. Your task is to set up the structure for a lightweight airplane game using Phaser 3, a popular HTML5 game framework. I don’t want to write a line of code myself, so please handle all the necessary file creation and setup.

First, create the following project structure:
avioncitos-FCM/
  │── index.html
  │── main.js
  │── assets/
  │    │── images/
  │    │── audio/
  │── css/
  │── js/
Execute the necessary commands using Python to create these directories and files.

Once the structure is created, populate index.html and main.js and verify Phaser is correctly added.

3. You are an expert game developer. Your task is to continue setting up the lightweight airplane game using Phaser 3. We have already created the basic project structure, and the initial HTML and JavaScript files are set up.

Next, we need to:

- Add 3 differents types of airplane and save it in assets/images directory
- At the beggining of the game show a home screen with an adhoc background to select one of the three differents types of airplane and add a Start button with a color and design adhoc.
- After the the game starts show other airplanes like enemies with another types of airplanes appearing randomly over the right side and moving to the left at the same distance as the airplane player but per second
- The enemies can shoot bullets (various types, normal bullets, short pulsars lasers, bombs, etc) as the same velocity in what the airplane player does.
- The airplane player must be appear on the left initialy and can dodge the enemies and its bullets moving in all directions with the keyboard arrows
- The game is going to have 3 levels/screens, each one is passed when the airplane player destroy all the enemies, to destroy each enemy it must be receive three bullets and explode with a smoking animation
- For level/screen must be appear 5 enemies adding 1 each time pass to another level
- In the third or final level must appear a big legend showing the player as a winner if it pass the level with 2 buttons, button Start (start the game at the first level/screen) and button Resume (go to the home screen)
- Add the keyword combination Ctrl + Space to shoot a big bomb towards the enemy, if the enemy recieve this bomb it must be destroyed completely
- Add sounds adhoc for the shootings and for the explosions when an airplane is destroy (enemies or player)
- The life of each airplane is about three bullets/shootings received, including enemies and player
- When an enemie reach the left side it must appear again in the right side in a randomly position
- When the player loses must show a big legen
d "You loosed" with a sad sound with the same two buttons similar when the player wins (Start and Resume buttons)

Note: All the images and sounds must be added in its respective directories

4. Make sure:

- The game is interactive.
- It works correctly in differents web browsers.

5. Launch the game.

6. The browser gives me the following error:

(index):1 Tracking Prevention blocked access to storage for https://cdn.jsdelivr.net/npm/phaser@3.90.0/dist/phaser.min.js.
(index):1 Tracking Prevention blocked access to storage for https://cdn.jsdelivr.net/npm/phaser@3.90.0/dist/phaser.min.js.
(index):1 Tracking Prevention blocked access to storage for https://cdn.jsdelivr.net/npm/phaser@3.90.0/dist/phaser.min.js.
(index):1 Tracking Prevention blocked access to storage for https://cdn.jsdelivr.net/npm/phaser@3.90.0/dist/phaser.min.js.
phaser.min.js:1      Phaser v3.90.0 (WebGL | Web Audio)  https://phaser.io/v390
:8080/favicon.ico:1  Failed to load resource: the server responded with a status of 404 (Not Found)
main.js:581 Uncaught TypeError: graphics.quadraticCurveTo is not a function
    at createGeneratedTextures (main.js:581:14)
    at BootScene.create (main.js:47:5)
    at initialize.create (phaser.min.js:1:965689)
    at initialize.loadComplete (phaser.min.js:1:965078)
    at a.emit (phaser.min.js:1:1643)
    at initialize.loadComplete (phaser.min.js:1:538099)
    at initialize.fileProcessComplete (phaser.min.js:1:537799)
    at initialize.onProcessComplete (phaser.min.js:1:530101)
    at AudioContext.<anonymous> (phaser.min.js:1:547020)

phaser.min.js:1 The AudioContext was not allowed to start. It must be resumed (or created) after a user gesture on the page.
(anonymous) @ phaser.min.js:1
setTimeout
onGameVisible @ phaser.min.js:1
a.emit @ phaser.min.js:1
(anonymous) @ phaser.min.js:1

7. The home page must works with the arrows keys besides the mouse to select the airplane or select the Start button, Start the game if the Enter key is pressed or click.

8. Adjust the lost screen, the legend must be "You lost" and as the home page must works with the arrows keys besides the mouse. Make sure the button Start works correctly always, seems sometimes not work.

9. The buttons Start and Resume in Home and Lost screen not responding to click yet