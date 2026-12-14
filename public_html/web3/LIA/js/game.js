const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d");
canvas.width = document.documentElement.clientWidth;
canvas.height = document.documentElement.clientHeight;
document.querySelector("#VNContainer").appendChild(canvas);

/* SPRITES */
let bgImage = new Image();
bgImage.src = "img/background.png";

let chImage = new Image();
chImage.src = "img/placeholder_char1.png";
    
var invImage = new Image();
invImage.src = "img/placeholder_char2.png";

// ITEM DATABASE
const itemDatabase = {
    "Item 1": {
        name: "Item 1",
        icon: invImage,
        description: "This is item 1.",
    },
    "Item 2": {
        name: "Item 2",
        icon: invImage,
        description: "This is item 2.",
    },
    "Item 3": {
        name: "Item 3",
        icon: invImage,
        description: "This is item 3.",
    }
    // Add more items as needed
};

// GAME STATE
let currentIndex = 0;
let activeChoiceBoxes = [];
let isAnimating = false;

let animState = {
    shakeX: 0,
    shakeY: 0,
    flashAlpha: 0,
    spriteOffsetX: 0
}

// TYPERWRITER STATE
let displayedChars = 0;
let isTyping = false;
let typewriterTimer = null;
const typingSpeed = 30;

// INVENTORY SYSTEM
let inventory = ["Item 1", "Item 2"];
let inventoryVisible = false;
let selectedItemIndex = 0;
let inventorySlotBoxes = [];

// TOGGLE INVENTORY BUTTON
const inventoryButton = {x: 20, y: 20, width: 150, height: 40};

// SCRIPT
const script = [
    {
        speaker: "Me",
        text: "Welcome to the game! Click to continue.",
        bg: bgImage,
        sprite: null
    },
    {
        speaker: "bandit",
        text: "testing.",
        bg: bgImage,
        sprite: chImage,
        animation: "slideInLeft",
        duration: 1500,
        autoAdvance: false
    },
    {
        speaker: "bandit",
        text: "animation test.",
        bg: bgImage,
        sprite: chImage,
        animation: "both",
        duration: 1500,
        autoAdvance: false
    },
    {
        speaker: "bandit",
        text: "testing show item",
        bg: bgImage,
        sprite: chImage,
        showItem: "Item 3"
    },
    {
        speaker: "bandit",
        text: "testing item.",
        bg: bgImage,
        sprite: chImage,
        addItem: "Item 3",
        jumpTo: 5
    },
    {
        speaker: "Me",
        text: "testing 2.",
        bg: bgImage,
        sprite: chImage,
        choices: [
            { text: "Choice 1", nextIndex: 6 },
            { text: "Choice 2 (lose Item 3)", nextIndex: 7, requiresItem: "Item 3" }
        ]
    },
    {
        speaker: "bandit",
        text: "testing 3.",
        bg: bgImage,
        sprite: chImage,
        jumpTo: 8
    },
    {
        speaker: "bandit",
        text: "thanks.",
        bg: bgImage,
        sprite: chImage,
        removeItem: "Item 3"
    },
    {
        speaker: "bandit",
        text: "he's gone.",
        bg: bgImage,
        sprite: null,
    }
];

// TYPEWRITER
function startTypewriter(fullText) {
    clearInterval(typewriterTimer);
    displayedChars = 0;
    isTyping = true;

    typewriterTimer = setInterval(() => {
        displayedChars++;
        render();

        if (displayedChars >= fullText.length) {
            finishTypewriter();
        }
    }, typingSpeed);
} 

function finishTypewriter() {
    clearInterval(typewriterTimer);
    const currentScene = script[currentIndex];
    displayedChars = currentScene.text.length;
    isTyping = false;
    render();
}

// TEXT WRAPPING
function wrapText(text, x, y, maxWidth, lineHeight) {
    const words = text.split(" ");
    let line = "";
    ctx.textAlign = "left";

    for (let i = 0; i < words.length; i++) { 
        const testLine = line + words[i] + " ";
        if (ctx.measureText(testLine).width > maxWidth && i > 0) {
            ctx.fillText(line, x, y);
            line = words[i] + " ";
            y += lineHeight;
        } else {
            line = testLine;
        }
    }
    ctx.fillText(line, x, y);
}

// DRAW INVENTORY TOGGLE BUTTON
function drawInvButton() {
    ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
    ctx.fillRect(inventoryButton.x, inventoryButton.y, inventoryButton.width, inventoryButton.height);
    ctx.strokeStyle = "white";
    ctx.lineWidth = 2;
    ctx.strokeRect(inventoryButton.x, inventoryButton.y, inventoryButton.width, inventoryButton.height);

    ctx.fillStyle = "white";
    ctx.font = "20px Arial";
    ctx.textAlign = "center";
    const label = inventoryVisible ? "Close Inventory" : `Inventory (${inventory.length})`;
    ctx.fillText(label, inventoryButton.x + inventoryButton.width / 2, inventoryButton.y + 26);
}

// DRAW INTERACTIVE INVENTORY
function drawInventoryModal() {
    inventorySlotBoxes = [];
    if (!inventoryVisible) return;

    // makes background darker when inventory is open
    ctx.fillStyle = "rgba(0, 0, 0, 0.9)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw inventory slots
    const panelW = 640;
    const panelH = 400;
    const panelX = (canvas.width - panelW) / 2;
    const panelY = (canvas.height - panelH) / 2;

    // header
    ctx.fillStyle = "#ffd700";
    ctx.font = "bold 24px Arial";
    ctx.textAlign = "center";
    ctx.fillText("Inventory", panelX + panelW / 2, panelY + 40);

    // divider line
    const splitX = panelX + 260;
    ctx.strokeStyle = "white";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(splitX, panelY + 60);
    ctx.lineTo(splitX, panelY + panelH - 50);
    ctx.stroke();

    if (inventory.length === 0) {
        ctx.fillStyle = "white";
        ctx.font = "18px Arial";
        ctx.textAlign = "center";
        ctx.fillText("Your inventory is empty.", panelX + panelW / 2, panelY + panelH / 2);
    } else {
        if (selectedItemIndex >= inventory.length) {
        selectedItemIndex = inventory.length - 1;
    }

    // clickable item slots
    inventory.forEach((item, index) => {
        const slotX = panelX + 20;
        const slotY = panelY + 60 + index * 60;
        const slotW = 220;
        const slotH = 50;

        inventorySlotBoxes.push({
            x: slotX,
            y: slotY,
            width: slotW,
            height: slotH,
            index
        });

        const isSelected = index === selectedItemIndex;
        ctx.fillStyle = isSelected ? "#ffd700cc" : "rgba(0, 0, 0, 0.8)";
        ctx.fillRect(slotX, slotY, slotW, slotH);
      
        ctx.strokeStyle = isSelected ? "rgba(255, 215, 0, 0.8)" : "white";
        ctx.lineWidth = isSelected ? 3 : 1;
        ctx.strokeRect(slotX, slotY, slotW, slotH); // changed fillrect to strokerect

        const slotData = itemDatabase[item] || { name: item, icon: null };

        if (slotData.icon && slotData.icon.complete && slotData.icon.naturalWidth > 0) {
            ctx.drawImage(slotData.icon, slotX + 8, slotY + 9, 32, 32);
        }

        ctx.fillStyle = isSelected ? "black" : "white";
        ctx.font = isSelected ? "bold 18px Arial" : "18px Arial";
        ctx.textAlign = "left";
        ctx.fillText(slotData.name, slotX + 48, slotY + 32);
    });

    // Selected item description
    const selectedItem = inventory[selectedItemIndex];
    const itemData = itemDatabase[selectedItem] || {
        name: selectedItem,
        icon: null,
        description: "No description available."
    };

    const descX = splitX + 20;
    const descY = panelY + 60;
    const descMaxW = panelW - 260;
    const iconSize = 64;

    // ITEM IMAGE
    ctx.strokeStyle = "#ffd700";
    ctx.lineWidth = 2;
        ctx.strokeRect(descX, descY, iconSize, iconSize);
        if (itemData.icon && itemData.icon.complete && itemData.icon.naturalWidth > 0) {
            ctx.drawImage(itemData.icon, descX + 4, descY + 4, iconSize - 8, iconSize - 8);
        }

    ctx.fillStyle = "#aaa";
    ctx.font = "18px Arial";
    ctx.textAlign = "left";
    ctx.fillText(itemData.name, descX + iconSize + 15, descY + 38);

    ctx.fillStyle = "white";
    ctx.font = "16px Arial";
    wrapText(itemData.description, descX, descY + 96, descMaxW, 28);
}

// FOOTER 
ctx.fillStyle = "#999";
ctx.font = "14px Arial";
ctx.textAlign = "center";
ctx.fillText("Click an item or use up/down to inspect, press ESC to close", canvas.width / 2, canvas.height - 10);
}

// RENDERING
function render() {
    const currentScene = script[currentIndex];
    activeChoiceBoxes = [];
    
    ctx.save();
    ctx.translate(animState.shakeX, animState.shakeY)

    // DRAW BACKGROUND
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (currentScene.bg && currentScene.bg.complete) {
        ctx.drawImage(currentScene.bg, 0, 0, canvas.width, canvas.height);
    }
    
    // DRAW SPRITE IN CENTER
    const boxHeight = 180;
    const spriteSize = 200;
    const spriteX = (canvas.width - spriteSize) / 2 + animState.spriteOffsetX;
    const spriteY = canvas.height - boxHeight - spriteSize - 10;
    
    if (currentScene.sprite && currentScene.sprite.complete) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(
            currentScene.sprite,
            0, 0, 32, 32,
            spriteX,
            spriteY,
            spriteSize,
            spriteSize);
    }
        
    // DRAW TEXT BOX
    const boxY = canvas.height - boxHeight - 20;
    ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
    ctx.fillRect(40, boxY, canvas.width - 80, boxHeight);
    ctx.strokeStyle = "white";
    ctx.lineWidth = 4;
    ctx.strokeRect(40, boxY, canvas.width - 80, boxHeight);
    
    
    // DRAW ITEM SHOWN
    if (currentScene.showItem) {
        const shownData = itemDatabase[currentScene.showItem] || {
            name: currentScene.showItem,
            icon: null
        };

        const cardW = 130;
        const cardH = 130;
        // POSITION ITEM CARD
        const cardX = canvas.width - cardW - 40;
        const cardY = boxY - cardH - 10

        // BACKGROUND AND BORDER
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(cardX, cardY, cardW, cardH);
        ctx.strokeStyle = "white";
        ctx.lineWidth = 4;
        ctx.strokeRect(cardX, cardY, cardW, cardH);

        // DRAW ITEM IN CARD
        const iconSize = 72;
        const iconX = cardX + (cardW - iconSize) / 2;
        const iconY = cardY + (cardH - iconSize) / 2;

        if (shownData.icon && shownData.icon.complete && shownData.icon.naturalWidth > 0) {
            ctx.drawImage(shownData.icon, iconX, iconY, iconSize, iconSize);
        }
    }

    // DRAW SPEAKER
    ctx.fillStyle = "#ffd700";
    ctx.font = "bold 24px Arial";
    ctx.textAlign = "left";
    ctx.fillText(currentScene.speaker, 60, boxY + 40);

    // DRAW DIALOGUE TEXT (Typewriter sliced)
    ctx.fillStyle = "white";
    ctx.font = "20px Arial";
    const visibleText = currentScene.text.slice(0, displayedChars);
    wrapText(visibleText, 60, boxY + 80, canvas.width - 120, 28);

    // DRAW CHOICES OR NEXT PROMPT (Only after typing & animations finish)
     if (!isAnimating && !isTyping) {
        if (currentScene.choices) {
            const availableChoices = currentScene.choices.filter(choice => {
                return !choice.requiresItem || inventory.includes(choice.requiresItem);
            });

            availableChoices.forEach((choice, index) => {
                const btnW = Math.min(650, canvas.width - 100);
                const btnH = 50;
                const btnX = (canvas.width - btnW) / 2;
                const btnY = 80 + index * 65;

                activeChoiceBoxes.push({
                    x: btnX,
                    y: btnY,
                    width: btnW,
                    height: btnH,
                    nextIndex: choice.nextIndex
                });

                ctx.fillStyle = "rgba(0, 0, 0, 0.85)";
                ctx.fillRect(btnX, btnY, btnW, btnH);
                ctx.strokeStyle = "white";
                ctx.lineWidth = 2;
                ctx.strokeRect(btnX, btnY, btnW, btnH);

                ctx.fillStyle = "white";
                ctx.font = "20px Arial";
                ctx.textAlign = "left";
                ctx.fillText(choice.text, btnX + 15, btnY + 32);
            });
        } else if (currentIndex < script.length - 1) {
            ctx.fillStyle = "white";
            ctx.font = "18px Arial";
            ctx.textAlign = "right";
            ctx.fillText("Click or press ENTER/SPACE to continue...", canvas.width - 70, boxY + boxHeight - 20);
        }
    }
    
    ctx.restore()
    
    if (animState.flashAlpha > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${animState.flashAlpha})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // DRAW INVENTORY OVERLAY AND BUTTON
    drawInventoryModal();
    drawInvButton();
}

function playSceneAnimation(scene) {
    isAnimating = true;
    const startTime = performance.now();
    const duration = scene.duration || 1000; 
    const offscreenDist = canvas.width / 2 + 200;

    function animateFrame(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeOut = 1 - Math.pow(1 - progress, 3);

        // SLIDE-IN ANIMATION
        if (scene.animation === "slideInLeft") {
            animState.spriteOffsetX = -offscreenDist * (1 - easeOut);
        } else if (scene.animation === "slideInRight") {
             animState.spriteOffsetX = offscreenDist * (1 - easeOut);
        }
        // SCREEN SHAKE
        if (scene.animation === "shake" || scene.animation === "both") {
            const intensity = 12 * (1 - progress);
            animState.shakeX = (Math.random() - 0.5) * intensity
            animState.shakeY = (Math.random() - 0.5) * intensity
        }
        // FLASH
        if (scene.animation === "flash" || scene.animation === "both") {
            animState.flashAlpha = 1 - progress;
        }

        render();

        if (progress < 1) {
            requestAnimationFrame(animateFrame);
        } else {
            // RESET
            animState.shakeX = 0;
            animState.shakeY = 0;
            animState.flashAlpha = 0;
            animState.spriteOffsetX = 0;
            isAnimating = false;

            // Only auto-advance if autoAdvance is NOT set to false
            if (scene.autoAdvance !== false && currentIndex < script.length - 1) {
                const nextIndex = scene.jumpTo !== undefined ? scene.jumpTo : currentIndex + 1;
                goToScene(nextIndex);
            } else {
                render(); // Unlocks controls and shows "Click to continue..."
            }
        }
    }
    requestAnimationFrame(animateFrame);
}

// SCENE ADVANCEMENT AND INVENTORY MANAGEMENT
function goToScene(index) {
    currentIndex = index;
    const scene = script[currentIndex];

    if (scene.addItem && !inventory.includes(scene.addItem)) {
        inventory.push(scene.addItem);
        selectedItemIndex = inventory.length - 1;
    }

    if (scene.removeItem) {
        inventory = inventory.filter(item => item !== scene.removeItem);
    }

    // TYPEWRITER
    startTypewriter(scene.text);

    // ANIMATION (Only once!)
    if (scene.animation) {
        playSceneAnimation(scene);
    } else {
        render();
    }
}

function advanceDialogue() {
    // Fixed: stop advancing only when choices ARE on screen (> 0)
    if (isAnimating || inventoryVisible) return;

    // ALLOW CLICKING TO ADVANCE TYPE
    if (isTyping) {
        finishTypewriter();
        return;
    }

    if (activeChoiceBoxes.length > 0) return;

    const currentScene = script[currentIndex];
    if (currentIndex < script.length - 1) {
        const nextIndex = currentScene.jumpTo !== undefined ? currentScene.jumpTo : currentIndex + 1;
        goToScene(nextIndex);
    }
}

function toggleInventory() {
    if (isTyping) finishTypewriter();
    inventoryVisible = !inventoryVisible;
    render();
}

// CONTROLS
canvas.addEventListener("click", function (e) {
    if (isAnimating) return;
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // INVENTORY BUTTON CLICK
    if (
        mouseX >= inventoryButton.x &&
        mouseX <= inventoryButton.x + inventoryButton.width &&
        mouseY >= inventoryButton.y &&
        mouseY <= inventoryButton.y + inventoryButton.height
    ) {
        toggleInventory();
        return;
    }

    if (inventoryVisible) {
        for (let box of inventorySlotBoxes) {
            if (
                mouseX >= box.x &&
                mouseX <= box.x + box.width &&
                mouseY >= box.y &&
                mouseY <= box.y + box.height
            ) {
                selectedItemIndex = box.index;
                render();
                return;
            }
        }
        return; // If inventory is open, don't advance dialogue
    }

    if (activeChoiceBoxes.length > 0) {
        for (let box of activeChoiceBoxes) {
            if (
                mouseX >= box.x &&
                mouseX <= box.x + box.width &&
                mouseY >= box.y &&
                mouseY <= box.y + box.height
            ) {
                goToScene(box.nextIndex);
                return;
            }
        }
        return;
    }

    advanceDialogue();
});

document.addEventListener("keydown", function (e) {
    if (isAnimating) return; // Locks all keys during unskippable scenes

    if (e.code === "KeyI" || (e.code === "Escape" && inventoryVisible)) {
        toggleInventory();
        return;
    }
    if (inventoryVisible) {
        if (inventory.length > 0) {
            if (e.code === "ArrowDown") {
                selectedItemIndex = (selectedItemIndex + 1) % inventory.length;
                render();
            } else if (e.code === "ArrowUp") {
                selectedItemIndex = (selectedItemIndex - 1 + inventory.length) % inventory.length;
                render();
            }
        }
        return;
    }
    
    if (e.code === "Enter" || e.code === "Space") {
        advanceDialogue();
    }
});

// REDRAW FIRST SCENE WHEN IMAGES LOAD
bgImage.onload = render;
chImage.onload = render;
invImage.onload = render;

// INITIAL RENDER
goToScene(0);