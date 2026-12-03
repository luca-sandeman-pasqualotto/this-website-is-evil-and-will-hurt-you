/* THE ACTUAL THING THE GAME IS ON */
// this is the canvas for the game
const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d");
canvas.width = document.documentElement.clientWidth;
canvas.height = document.documentElement.clientHeight;
document.querySelector("#gameBox").appendChild(canvas);

/* SPRITES */
// Image d'arrière-plan
let bgImage = new Image();
bgImage.src = "images/floor.png";

// Estampe gagnant
let winImage = new Image();
winImage.src = "images/gameover.png";

// game over screen
var overImage = new Image();
overImage.src = "images/baddy_spritesheet.png"

// player sprites
let playerImage = new Image();
playerImage.src = "images/spritesheet_simple.png";

// baddies
var baddyImage = new Image();
baddyImage.src = "images/baddy_spritesheet.png"

// Image des goodies
let goodyImage = new Image();
goodyImage.src = "images/bullet_goody.png";
let beltImage = new Image();
beltImage.src = "images/ammo_belt.png";

// Image des bullets
let bulletImage = new Image();
bulletImage.src = "images/bullet_spritesheet.png";

// rock sprite
let rockImage = new Image();
rockImage.src = "images/rocks.png";

// cactus sprite
let cactusImage = new Image();
cactusImage.src = "images/cactus.png";

// scene
let scene = new Image();
scene.src = "images/scene.png"

/* SOUNDS */

// Dead sound
let deadSound = new Audio();
deadSound.src = "aud/dead.wav"

// enemy hit sound
let hitSound = new Audio();
hitSound.src = "aud/hit.wav"

// pick up bullet sound
let bulletPickup = new Audio();
bulletPickup.src = "aud/pickupbullet.wav"
let beltPickup = new Audio();
beltPickup.src = "aud/pickupbelt.wav"

// level up sound
let levelSound = new Audio();
levelSound.src = "aud/levelup.wav"

// background song
let bgSong = new Audio()
bgSong.src = "aud/bg_song.wav"

/* GLOBAL OBJECTS */
const player = {
    speed : 2.5, // movement in pixels per tick
    width : 32,
    height : 32,
    sprite: 1,
    ammo: 3
};

// put 3 goodies into the array
goodies = [
    {width: 32, height: 32}, // one goody
    {width: 32, height: 32}, // two goodies
    {width: 32, height: 32}, // three goodies
];

belts = [
    {width: 32, height: 32}
]

baddies = [ // array for baddies
    {width: 32, height: 32}, // one baddy
    {width: 32, height: 32}, // two baddies
    {width: 32, height: 32}, // three baddies
];

/* VARIABLES */
var gameOver;
var gameState = "intro";

// flash screen at beginning
var flash = document.getElementById("flash");

// arrays
let rocks = []; // array for rocks
let cactuses = []; // array for rocks
let bullets = []; // variable for bullets

// level
var lvl;

// variables of speed
let vY = 0;
let vX = 0;

// baddy speed variables
let bdvY = 0;
let bdvX = 0;

function renderIntro() {
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(scene, 0, 100, canvas.width, 500)

    ctx.fillStyle = "white";
    ctx.font = "bold 20px 'Press Start 2P', system-ui";
    ctx.textAlign = "center";
    ctx.fillText("Dans le désert,", canvas.width / 2, canvas.height / 2 - 100);
    ctx.fillText("notre héros tombe dans une embuscade.", canvas.width / 2, canvas.height / 2 - 50);
    ctx.fillText("clic ESPACE pour tirer.", canvas.width / 2, canvas.height / 2 + 10);

    ctx.font = "bold 32px 'Press Start 2P', system-ui";
    ctx.fillText("Clic ENTER pour commencer", canvas.width / 2, canvas.height / 2 + 200);
}

let canShoot = true;

document.addEventListener("keydown", function (e) {
    if (gameState === "intro" && e.key === "Enter") {
        gameState = "playing";
        init();
    }
});

/* CONTROLS */
// manage the keyboard commands
addEventListener("keydown", function (e) {
    if (e.key == "ArrowUp") { // up arrowkey
        vX = 0;
        vY = -player.speed;
        player.sprite = 0;
    }
    if (e.key == "ArrowDown") { // down arrowkey
        vX = 0;
        vY = player.speed;
        player.sprite = 1;
    }
    if (e.key == "ArrowLeft") { // left arrowkey
        vX = -player.speed;
        vY = 0;
        player.sprite = 3;
    }
    if (e.key == "ArrowRight") { // right arrowkey
        vX = player.speed;
        vY = 0;
        player.sprite = 2;
    }
    if (e.key == " ") { // SHOOT space bar
        shoot();
    }
}, false);

//  manage the mobile commands
addEventListener("touchstart", function (e) {
    if (e.target.id == "uArrow") { // up
        vX = 0;
        vY = -player.speed;
        player.sprite = 0;
    } else if (e.target.id == "dArrow") { // down
        vX = 0;
        vY = player.speed;
        player.sprite = 1;
    } else if (e.target.id == "lArrow") { // left
        vX = -player.speed;
        vY = 0;
        player.sprite = 3;
    } else if (e.target.id == "rArrow") { // right
        vX = player.speed;
        vY = 0;
        player.sprite = 2;
    } else { // STOP if you touch another key
        vX = 0;
        vY = 0;
    }
}, false);

/* INITIAL STATE : INIT */
const init = function () {
    // put the player in the middle
    player.x = (canvas.width - player.width) / 2;
    player.y = (canvas.height - player.height) / 2;
     
    // put the goodies in random places
    for (let i in goodies) {
        goodies[i].x = (Math.random() * (canvas.width - goodies[i].width));
        goodies[i].y = (Math.random() * (canvas.height - goodies[i].height));
    }
    for (let i in belts) {
        belts[i].x = (Math.random() * (canvas.width - belts[i].width));
        belts[i].y = (Math.random() * (canvas.height - belts[i].height));
    }
    
    // put baddies in random places
    for (let i in baddies) {
        let safe = false;
        let spawnX, spawnY;

        let maxWidth = (canvas.width > 100) ? canvas.width : window.innerWidth;
        let maxHeight = (canvas.height > 100) ? canvas.height : window.innerHeight;
        while (!safe) {
            spawnX = Math.random() * (maxWidth - 32);
            spawnY = Math.random() * (maxHeight - 32);
            let dx = spawnX - player.x;
            let dy = spawnY - player.y;
            if (Math.sqrt(dx * dx + dy * dy) > 250) safe = true;
        }
        baddies[i].x = spawnX;
        baddies[i].y = spawnY;
        baddies[i].v = (Math.random() * 1.25) + 0.5;
        baddies[i].sprite = 0;
        baddies[i].vX = (Math.random() > 0.5 ? 1 : -2) * baddies[i].v;
        baddies[i].vY = (Math.random() > 0.5 ? 1 : -2) * baddies[i].v;
        baddies[i].moveTimer = 30 + Math.random() * 20;
        console.log(baddies[i]);
    }

    for (let i = 0; i < 10; i++) {
        rocks.push({
            width: 32,
            height: 32
        });
    }
    for (let i = 0; i < 10; i++) {
        cactuses.push({
            width: 32,
            height: 32
        });
    }

    for (let b in rocks) {
        let safe = false;
        let spawnX, spawnY;
        let bddySafe = false

        while (!safe) {
            spawnX = Math.random() * (canvas.width - rocks[b].width);
            spawnY = Math.random() * (canvas.height - rocks[b].height);
            
            let dx = spawnX - player.x;
            let dy = spawnY - player.y;
            for (let i in baddies) {
                let bddx = spawnX - baddies[i].vX;
                let bddy = spawnY - baddies[i].vY;
                let bddyDistance = Math.sqrt(bddx * bddx + bddy * bddy);
                if (bddyDistance > 55) {
                    bddySafe = true;
                }
            }
            let distance = Math.sqrt(dx * dx + dy * dy);
            if (distance > 100) {
                safe = true;
            }
        }

        rocks[b].x = spawnX;
        rocks[b].y = spawnY;
    }

    for (let i in cactuses) {
        let safe = false;
        let bddySafe = false;
        let spawnX, spawnY;

        while (!safe) {
            spawnX = Math.random() * (canvas.width - cactuses[i].width);
            spawnY = Math.random() * (canvas.height - cactuses[i].height);

            for (let i in baddies) {
                let bddx = spawnX - baddies[i].vX;
                let bddy = spawnY - baddies[i].vY;
                let bddyDistance = Math.sqrt(bddx * bddx + bddy * bddy);
                if (bddyDistance > 55) {
                    bddySafe = true;
                }
            }

            let dx = spawnX - player.x;
            let dy = spawnY - player.y;
            let distance = Math.sqrt(dx * dx + dy * dy);
            if (distance > 100) {
                safe = true;
            }
        }
        cactuses[i].x = spawnX;
        cactuses[i].y = spawnY;
    }
    
    gameOver = false;
    lvl = 1;
    main(); // starts the loop
};

/* MAIN LOOP : MAIN */
const main = function () { 
    if (gameState === "intro") {
        renderIntro();
        window.requestAnimationFrame(main)
        return;
    }

    bgSong.play()

    if (checkLevel()) {
        lvl++;
        levelSound.play()
        
        // refreshes the baddies array
        baddies = [];
        
        let BaddiesNeeded = 3 + ((lvl - 1) * 2);
        
        for (let i = 0; i < BaddiesNeeded; i++) {
            let safe = false;
            let spawnX, spawnY;
            
            while (!safe) {
                spawnX = Math.random() * (canvas.width - 32);
                spawnY = Math.random() * (canvas.height - 32);
                
                let dx = spawnX - player.x;
                let dy = spawnY - player.y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                if (distance > 150) {
                    safe = true;
                }
            }
            baddies.push({
                width: 32,
                height: 32,
                x: spawnX,
                y: spawnY,
                v: (Math.random() * 1.25) + 0.5,
                sprite: 0,
                vX: 0,
                vY: 0,
                moveTimer: 0
            });
            // raise level by 1
            console.log(baddies)
        }
        
    }
    // if (checkWin()) {
        //     render("win");
        // }
        else if (gameOver) {
            // LOSE
            gameOver = true;
            if (overImage.complete) {
                bgSong.currentTime = 0;
            }
        } else {
            // not won yet, play game
            // place the player
            if (player.x > 0 &&
                player.x < canvas.width - player.width) {
                    player.x += vX;
                }
                else {
                    player.x -= vX;
                    // vX = -vX; //bounce
                    vX = vY // makes it not bounce
                    canvas.height - player.height - 1
                }
                if (player.y > 0 &&
                    player.y < canvas.height - player.height) {
                        player.y += vY
                    }
                    else {
                        player.y -= vY;
                        // vY = -vY; // bounce
                        vY = vX // not bounce
                        canvas.width - player.width - 1              
                    }
                    
                    // spawns goodies
                    if (Math.random() > 0.99) {
                        spawnGoodies();
                    }
                    
                    if ((Math.random() > 0.99) / belts) {
                        spawnBelts();
                    }
                    
                    // Verifies collisions
                    for (let i in goodies) {
                        if (checkCollision(player, goodies[i])) {
                            player.ammo += 1;
                            goodies.splice(i, 1);
                            bulletPickup.play();
                            bulletPickup.currentTime = 0;
                            break;
                        }
                    }
                    for (let i in belts) {
                        if (checkCollision(player, belts[i])) {
                            player.ammo += 5;
                            belts.splice(i, 1);
                            beltPickup.play();
                            break;
                        }
                    }
                    for (let i in rocks) {
                        if (checkCollision(player, rocks[i])) {
                            vX = 0
                            vY = 0
                            break;
                        }
                        
                        for (var c in bullets) {
                            if (checkCollision(rocks[i], bullets[c])) {
                                bullets.splice(c, 1);
                            }
                        }
                    }
                    
                    for (let i in cactuses) {
                        if (checkCollision(player, cactuses[i])) {
                            vX = 0
                            vY = 0
                            break;
                        }
                        
                        for (var c in bullets) {
                            if (checkCollision(cactuses[i], bullets[c])) {
                                bullets.splice(c, 1);
                            }
                        }
                    }
                    for (let i in baddies) {
                        // Tick down timer
                        baddies[i].moveTimer--;
                        
                        // when timer hits 0, make new decision
                        if (baddies[i].moveTimer <= 0) {
                            // Reset timer (choose a new direction roughly every 30 to 40 frames)
                            baddies[i].moveTimer = 30 + Math.random() * 10;
                            let diffX = player.x - baddies[i].x;
                            let diffY = player.y - baddies[i].y;
                            
                            // 70% chance to set speed towards the player, 30% chance to go totally random
                            if (Math.random() < 0.70) {
                                baddies[i].vX = (diffX > 0) ? baddies[i].v : -baddies[i].v;
                                baddies[i].vY = (diffY > 0) ? baddies[i].v : -baddies[i].v;
                            } else {
                                baddies[i].vX = (Math.random() > 0.2) ? baddies[i].v : -baddies[i].v;
                                baddies[i].vY = (Math.random() > 0.2) ? baddies[i].v : -baddies[i].v;
                            }
                        }
                        
                        // move the baddy based on its velocities
                        baddies[i].x += baddies[i].vX;
                        baddies[i].y += baddies[i].vY;
                        
                        if (baddies[i].x < 0) {
                            baddies[i].x = 0; baddies[i].vX = -baddies[i].vX;
                        }
                        if (baddies[i].x > canvas.width - baddies[i].width) {
                            baddies[i].x = canvas.width - baddies[i].width; baddies[i].vX = -baddies[i].vX;
                        }
                        if (baddies[i].y < 0) {
                            baddies[i].y = 0; baddies[i].vY = -baddies[i].vY;
                        }
                        if (baddies[i].y > canvas.height - baddies[i].height) {
                            baddies[i].y = canvas.height - baddies[i].height; baddies[i].vY = -baddies[i].vY;
                        }
                        
                        // check collision for player
                        
                        if (checkCollision(player, baddies[i])) {
                            gameOver = true;
                            deadSound.play();
                            break;
                        }
                        
                        for (let o in rocks) {
                            if (checkCollision(baddies[i], rocks[o])) {
                                baddies[i].x -= baddies[i].vX;
                                baddies[i].y -= baddies[i].vY;
                                baddies[i].moveTimer = 0;
                                break;
                            }
                        }
                        for (let o in cactuses) {
                            if (checkCollision(baddies[i], cactuses[o])) {
                                baddies[i].x -= baddies[i].vX;
                                baddies[i].y -= baddies[i].vY;
                                baddies[i].moveTimer = 0;
                                break;
                            }
                        }
                        // check collision for bullets
                        for (var c in bullets) { 
                            if (!baddies[i]) continue;  
                            if (checkCollision(baddies[i], bullets[c])) { 
                                baddies.splice(i, 1);
                                bullets.splice(c, 1);  
                                hitSound.play();
                            }
                        }
                    }
                    
                    /* BULLETS */
                    // this needs to be in the main loop since bullets can collide and kill goodies
                    for (var c in bullets) {
                        bullets[c].x = bullets[c].x + bullets[c].bvX;
                        bullets[c].y = bullets[c].y + bullets[c].bvY;
                    }        
                    
                }
                render()
                window.requestAnimationFrame(main)
            };    
            
            /* DISPLAY : RENDER */
            const render = function (s) { 
                //Nettoyer l’écran/canvas sur chaque tic
                if (bgImage.complete) {
                    ctx.fillStyle = ctx.createPattern(bgImage, 'repeat');
                    
                    const scaleFactor = 2;
                    ctx.save();
                    
                    ctx.scale(scaleFactor , scaleFactor);
                    
                    ctx.fillRect(0, 0, canvas.width / scaleFactor, canvas.height / scaleFactor);
                    ctx.restore();
                }

                    if (s = gameOver) {  // statut: on a gagné, afficher le cadre gagnant
                        ctx.fillStyle = "black";
                        ctx.fillRect(0, 0, canvas.width, canvas.height);
                        bgSong.pause();
                        
                        if (winImage.complete) {
                            ctx.drawImage(winImage, 0, 15, canvas.width, 750);
                        }
                         ctx.fillStyle = "white";
                         ctx.font = "bold 20px 'Press Start 2P', system-ui";
                         ctx.textAlign = "center";
                         ctx.fillText("On t’a eu, cow-boy.", canvas.width / 2, canvas.height / 2 - 100);
                        ctx.clearRect();
                    } 

                    if (playerImage.complete) {
                        // Draw the right image according to direction
                        
                        // First set the correct sprite reference according to movement
                        if (vX != 0) { //we are moving horizontally
                            //If X is over 0, move right; otherwise move left
                            vX > 0 ? player.sprite = 2 : player.sprite = 3;
                        }
                        else { // we are moving vertically
                            //If Y is over 0, move down; otherwise move up
                            vY > 0 ? player.sprite = 1 : player.sprite = 0;
                        }
                        // Each sprite is 32 pixels wide on the spritesheet
                        // So the value of player.frame can be used to switch between the sprites by multiplying by 32
                        ctx.drawImage(playerImage, player.sprite * 16, 0, 16, 16, player.x, player.y, 32 , 32);
                        //the elements of this are:
                        // playerImage,
                        // the x coordinate of the crop frame for the sprite (location of sprite in image)
                        // the y coordinate of the crop frame for the sprite
                        // the width of the sprite
                        // the height of the sprite
                        // the x coordinate where to paint on the canvas
                        // the y coordinate where to paint on the canvas
                        // the width of the sprite on the canvas
                        // the height of the sprite on the canvas
                    }
                    
                    if (goodyImage.complete) {
                        for (let i in goodies) {
                            ctx.drawImage(goodyImage, goodies[i].x, goodies[i].y);       
                        }
                    }
                    if (beltImage.complete) {
                        for (let i in belts) {
                            ctx.drawImage(beltImage, belts[i].x, belts[i].y, 32, 32);       
                        }
                    }
                    if (rockImage.complete) {
                        for (let i in rocks) {
                            ctx.drawImage(rockImage, rocks[i].x, rocks[i].y, 32, 32);       
                        }
                    }
                    if (cactusImage.complete) {
                        for (let i in cactuses) {
                            ctx.drawImage(cactusImage, cactuses[i].x, cactuses[i].y, 32, 32);       
                        }
                    }
                    
                    if (baddyImage.complete) {
                        for (let i in baddies) {
                            ctx.drawImage(
                                baddyImage,
                                baddies[i].sprite * 16, 0, 16, 16,
                                baddies[i].x,
                                baddies[i].y,
                                32, 32);
                            }
                        };
                        
                        for (var c in bullets) {
                            if (bullets[c].bvX != 0) { //we are moving horizontally
                                //If X is over 0, move right; otherwise move left
                                bullets[c].bvX > 0 ? bullets.sprite = 0 : bullets.sprite = 1;
                            } else { // we are moving vertically
                                //If Y is over 0, move down; otherwise move up
                                bullets[c].bvY > 0 ? bullets.sprite = 2 : bullets.sprite = 3;
                            }
                            ctx.drawImage(
                                bulletImage,
                                bullets.sprite * 16, 0, 16, 16,
                                bullets[c].x,
                                bullets[c].y,
                                16, 16);
                            }
                            
                            //Label
                            ctx.fillStyle = "rgba(0, 0, 0, 1)";
                            ctx.font = "14px monospace"; //peut être une fonte CSS
                            ctx.fillText("Baddies restants: " + baddies.length, 32, 32);
                            ctx.fillText("Niveaux: " + lvl, 32, 64);
                            ctx.fillText("Ammo: " + player.ammo, 32, 96);
                        };
                        
                        // spawns goodies after random period
                        var spawnGoodies = function () {
                            goodies.push({
                                width: 32,
                                height: 32,
                                x: (Math.random() * (canvas.width - 32)),
                                y: (Math.random() * (canvas.height - 32))
                            });
                        };
                        
                        var spawnBelts = function () {
                            belts.push({
                                width: 32,
                                height: 32,
                                x: (Math.random() * (canvas.width - 32)),
                                y: (Math.random() * (canvas.height - 32))
                            });
                        };
                        
                        
                        /* OTHER FUNCTIONS */
                        //  Verifies collisions
                        const checkCollision = function (obj1,obj2) {
                            return (obj1.x < (obj2.x + obj2.width) &&
                            (obj1.x + obj1.width) > obj2.x &&
                            obj1.y < (obj2.y + obj2.height) &&
                            (obj1.y + obj1.height) > obj2.y
                        );
                    };
                    
                    // verify if the player won
                    const checkLevel = function () {
                        if (baddies.length > 0) {
                            return false;
                        } else {
                            return true;
                        }
                    };
                    
                    // BULLETS this function creates new bullets
                    var shoot = function () {
                        if (player.ammo <= 0) {
                            canShoot = false;
                        }
                        let bulletSpeed = 8;
                        let bvX = 0;
                        let bvY = 0;
                        let bulletSound = new Audio;
                        bulletSound.src = "aud/shoot.wav"
    
                        if (canShoot) {
                            if (player.sprite === 1) {
                                bvY = bulletSpeed;
                            }
                            if (player.sprite === 0) {
                                bvY = -bulletSpeed;
                            }
                            if (player.sprite === 2) {
                                bvX = bulletSpeed;
                            }
                            if (player.sprite === 3) {
                                bvX = -bulletSpeed;
                            }
        
        let newBullet = {
            x: player.x + (player.width / 2) - 4, // Centers the bullet horizontally
            y: player.y + (player.height / 2) - 4, // Centers the bullet vertically
            width: 8,
            height: 8,
            bvX: bvX,
            bvY: bvY
        };
        bullets.push(newBullet)
        bulletSound.play();
        player.ammo--;
    }
    canShoot = false;
    setTimeout(function() {
        canShoot = true;
    }, 200);
};
                    // var winAnimation = function () {
                        // 		if (bgImage.complete) {
                            // 			ctx.fillStyle = ctx.createPattern(bgImage, 'repeat');
                            // 			ctx.fillRect(0,0,canvas.width,canvas.height);
                            // 		}
                            // 		//WIN display win frame
                            // 		if (winImage.complete) {
                                // 			//ctx.drawImage(winImage, 0, 0);
                                // 			ctx.drawImage(winImage,
                                // 				(canvas.width-winImage.width)/2,
                                // 				(canvas.height-winImage.height)/2);
                                // 		}
                                
                                // 		//handle the animation
                                // 		switch(player.sprite) {  //we have 4 sprites
                                // 			case 0: //first frame
                                // 				ctx.drawImage(playerImage, 0, 0, 32, 32, player.x, player.y, 64, 64);
                                // 				player.sprite++;
                                // 				break;
                                // 			case 1: //second frame
                                // 				ctx.drawImage(playerImage, 96, 0, 32, 32, player.x, player.y, 64, 64);
                                // 				player.sprite++;
                                // 				break;
                                // 			case 2:  //third frame
                                // 				ctx.drawImage(playerImage, 32, 0, 32, 32, player.x, player.y, 64, 64);
                                // 				player.sprite++;
                                // 				break;
                                // 			case 3:  //fourth and last frame
                                // 				ctx.drawImage(playerImage, 64, 0, 32, 32, player.x, player.y, 64, 64);
                                // 				player.sprite = 0;
                                // 				break;
                                // 		}
                                
                                // };
                                       
                                // load the game
                                init();