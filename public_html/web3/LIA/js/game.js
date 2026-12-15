const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d");
canvas.width = document.documentElement.clientWidth;
canvas.height = document.documentElement.clientHeight;
document.querySelector("#VNContainer").appendChild(canvas);

// BACKGROUND
let crimeImage = new Image();
crimeImage.src = "img/background.png";
let jailImage = new Image();
jailImage.src = "img/background2.png";
let lobbyImage = new Image();
lobbyImage.src = "img/background3.png";
let courtImage = new Image();
courtImage.src = "img/background4.png";
let judgeImage = new Image();
judgeImage.src = "img/background5.png";
let baddyImage = new Image();
baddyImage.src = "img/background6.png";

// SPRITES
let susImage = new Image();
susImage.src = "img/placeholder_char1.png";
let detImage = new Image();
detImage.src = "img/placeholder_char3.png";
let prosImage = new Image();
prosImage.src = "img/placeholder_char4.png";
let judImage = new Image();
judImage.src = "img/placeholder_char5.png";

// ITEMS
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
        name: "Poison",
        icon: invImage,
        description: "This is item 2.",
    },
    "Item 3": {
        name: "Item 3",
        icon: invImage,
        description: "This is item 3.",
    },
    "Item 4": {
        name: "Autopsy Report",
        icon: invImage,
        description: "This is item 4.",
    },
    "Item 5": {
        name: "Lipstick",
        icon: invImage,
        description: "This is item 5.",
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
    spriteOffsetX: 0,
    spriteAlpha: 1,
    sceneAlpha: 1,
    sceneFadeActive: false
}

// TYPERWRITER STATE
let displayedChars = 0;
let isTyping = false;
let typewriterTimer = null;
const typingSpeed = 55;

// INVENTORY SYSTEM
let inventory = ["Item 1"];
let inventoryVisible = false;
let selectedItemIndex = 0;
let inventorySlotBoxes = [];

// EVIDENCE 
let collectedEvidence = [];
let activeSceneItems = [];
let investigationMessage = null;
let investigationMessageType = null;

// TOGGLE INVENTORY BUTTON
const inventoryButton = {x: 20, y: 20, width: 150, height: 40};

// SCRIPT
const script = [
    { //0
        speaker: "Me",
        text: "My name is John Lawyer. I'm a defence attorney.",
        bg: null,
        sprite: null,
        hideInvButton: true
    },
    { //1
        speaker: "Me",
        text: "For some reason, I decided a murder case was perfect for my first trial.",
        bg: null,
        sprite: null,
        hideInvButton: true
    },
    { //2
        speaker: "Me",
        text: "The suspect's name is Placeholder Name, a college student.",
        bg: null,
        sprite: susImage,
        animation: "fadeIn",
        durations: 1200,
        hideInvButton: true,
        autoAdvance: false
    },
    { //3
        speaker: "Me",
        text: "She was arrested for, apparently, murdering her boyfriend.",
        bg: null,
        sprite: susImage,
        hideInvButton: true
    },
    { //4
        speaker: "Me",
        text: "For some reason, I know she didn't do it.",
        bg: null,
        sprite: susImage,
        hideInvButton: true
    },
    { //5
        speaker: "Me",
        text: "Now, it's my job to prove that fact.",
        bg: null,
        sprite: susImage,
        hideInvButton: true,
        animation: "fadeOut,",
        duration: 800,
        autoAdvance: false,
    },
    { //6
        bg: crimeImage,
        sprite: null,
        animation: "sFadeIn",
        duration: 2000,
        hideInvButton: true,
        hideText: true
    },
    { //7
        speaker: "Me",
        text: "So, this is the crime scene.",
        bg: crimeImage,
        sprite: null,
    },
    { //8
        speaker: "Me",
        text: "And that must be the boyfriend I've heard so much about.",
        bg: crimeImage,
        sprite: null,
    },
    { //9
        speaker: "Me",
        text: "Well, I should probably start looking for clues.",
        bg: crimeImage,
        sprite: null,
    },
    { //10
        bg: crimeImage,
        sprite: null,
        hideText: true,
        investigateItems: [
            {
                id: "Poison",
                itemKey: "Item 2",
                x: 220,
                y: 340,
                width: 48,
                height: 48,
                pickupText: "Poison added to inventory."
            },
            {
                id: "Fingerprint",
                itemKey: "Item 3",
                x: 20,
                y: 540,
                width: 48,
                height: 48,
                pickupText: "Fingerprint added to inventory."
            }
        ]
    },
    { //11
        speaker: "Me",
        text: "Alright, that should be everything.",
        bg: crimeImage,
        sprite: null,
    },
    { //12
        speaker: "???",
        text: "Hey! Who are you, you're not supposed to be here!",
        bg: crimeImage,
        sprite: null,
        animation: "both",
        durations: {
            shake: 800,
            flashAlpha: 1500
        },
        autoAdvance: false
    },
    { //13
        speaker: "Me",
        text: "That's not good.",
        bg: crimeImage,
        sprite: null,
    },
    { //14
        speaker: "???",
        text: "I'm talking to you! Who are you?!",
        bg: crimeImage,
        sprite: detImage,
        animation: "slideInLeft",
        duration: 1500,
        autoAdvance: false,
        choices: [
            { text: "I'm... just getting out of here!", nextIndex: 15 },
            { text: "I'm an attorney (Show badge)", nextIndex: 18, requiresItem: "Item 1" }
        ]
    },
    { //15
        speaker: "Me",
        text: "I'm... I'm just getting out here!",
        bg: crimeImage,
        sprite: detImage,
    },
    { //16
        speaker: "???",
        text: "Oh no you don't, you're not going anywhere!",
        bg: crimeImage,
        sprite: detImage,
        animation: "both",
        durations: {
            shake: 800,
            flashAlpha: 1500
        },
        autoAdvance: false
    },
    { //17
        speaker: "Me",
        text: "Fine, fine! I'm an attorney!",
        bg: crimeImage,
        sprite: detImage,
        showItem: "Item 1",
        jumpTo: 19
    },
    { //18
        speaker: "Me",
        text: "I'm an attorney, see?",
        bg: crimeImage,
        sprite: detImage,
        showItem: "Item 1"
    },
    { //19
        speaker: "Detective Placeholder",
        text: "Oh, an attorney. You're probably the girl's lawyer, aren't you?",
        bg: crimeImage,
        sprite: detImage,
    },
    { //20
        speaker: "Me",
        text: "That's right.",
        bg: crimeImage,
        sprite: detImage,
    },
    { //21
        speaker: "Detective Placeholder",
        text: "Ah. I was told to expect the lawyer, guess I didn't imagine they'd be sculking around the place.",
        bg: crimeImage,
        sprite: detImage,
    },
    { //22
        speaker: "Me",
        text: "(Note to self: maybe you should ask to see the crime scene first.)",
        bg: crimeImage,
        sprite: detImage,
    },
    { //23
        speaker: "Detective Placeholder",
        text: "Anyway, I've got something for you.",
        bg: crimeImage,
        sprite: detImage,
    },
    { //24
        speaker: "Me",
        text: "You do?",
        bg: crimeImage,
        sprite: detImage,
    },
    { //25
        speaker: "Detective Placeholder",
        text: "Yeah, an autopsy report.",
        bg: crimeImage,
        sprite: detImage,
        showItem: "Item 4",
        addItem: "Item 4",
    },
    { //26
        text: "The detective gave you an autopsy report.",
        bg: crimeImage,
        sprite: detImage,
        showItem: "Item 4",
    },
    { //27
        speaker: "Detective Placeholder",
        text: "I was told to give that to you, it contains all the information surrounding the victim's death.",
        bg: crimeImage,
        sprite: detImage,
    },
    { //28
        speaker: "Me",
        text: "Alright, thanks detective.",
        bg: crimeImage,
        sprite: detImage,
    },
    { //29
        speaker: "Detective Placeholder",
        text: "I should warn you though, all the evidence we've collected so far points to that girl being the culprit.",
        bg: crimeImage,
        sprite: detImage,
    },
    { //30
        speaker: "Me",
        text: "...Gee, thanks detective.",
        bg: crimeImage,
        sprite: detImage,
    },
    { //31
        speaker: "Detective Placeholder",
        text: "Look, I'm leaving now, but I'll make sure the boys know you can stick around. Just don't take too long, alright?",
        bg: crimeImage,
        sprite: detImage,
    },
    { //32
        speaker: "Me",
        text: "Uh, yeah. You got it, I shouldn't need too much extra time here.",
        bg: crimeImage,
        sprite: detImage,
    },
    { //33
        speaker: "Detective Placeholder",
        text: "Who knows, maybe you'll find something we missed..",
        bg: crimeImage,
        sprite: detImage,
        autoAdvance: false,
    },
    { //34
        bg: crimeImage,
        sprite: detImage,
        animation: "fadeOut",
        duration: 800,
        hideText: true,
        autoAdvance: false,
    },
    { //35
        speaker: "Me",
        text: "Alright then, I should probably give the crime scene one more look before I leave.",
        bg: crimeImage,
        sprite: null,
    },
    { //36
        speaker: "Me",
        text: "I know I probably shouldn't, but... it wouldn't hurt to look at the victim's body for more clues.",
        bg: crimeImage,
        sprite: null,
    },
    { //37
        bg: crimeImage,
        sprite: null,
        hideText: true,
        investigateItems: [
            {
                id: "Lipstick",
                itemKey: "Item 5", 
                x: 220,
                y: 340,
                width: 48,
                height: 48,
                pickupText: "Is that... lipstick... on his back?"
            },
        ]
    },
    { //38
        speaker: "Me",
        text: "Interesting... I think I've found everything I need here.",
        bg: crimeImage,
        sprite: null,
    },
    { //39
        bg: crimeImage,
        sprite: null,
        animation: "sFadeOut",
        duration: 1500,
        hideText: true,
        hideInvButton: true
    },
    { //40
        speaker: "Me",
        text: "I quickly made my way back to the precinct to talk to my client, and figure out who's lipstick that was.",
        bg: null,
        sprite: null,
        hideInvButton: true
    },
    { //41
        text: "County precinct, Holding cell #5",
        bg: jailImage,
        sprite: null,
        animation: "sFadeIn",
        duration: 1500,
        hideInvButton: true,
        hideText: true,
        autoAdvance: false
    },
    { //42
        speaker: "Placeholder Name",
        text: "Oh, Mister Attorney, you're back! Did you find anything?",
        bg: jailImage,
        sprite: susImage,
        choices: [
            { text: "I did, this poison", nextIndex: 43, requiresItem: "Item 2" },
            { text: "I did, this footprint", nextIndex: 59, requiresItem: "Item 3" },
        ]
    },
    { //43
        speaker: "Me",
        text: "Yeah, I did. This bottle of poison was found next to the victim's body.",
        bg: jailImage,
        sprite: susImage,
        showItem: "Item 2"
    },
    { //44
        speaker: "Me",
        text: "Moreover, it has your fingerprints on it.",
        bg: jailImage,
        sprite: susImage,
        showItem: "Item 2"
    },
    { //45
        speaker: "Placeholder Name",
        text: "What?! How is that possible? I've never held poison in my life!",
        bg: jailImage,
        sprite: susImage,
        animation: "both",
        durations: {
            shake: 800,
            flashAlpha: 1500
        },
        autoAdvance: false,
        showItem: "Item 2"
    },
    { //46
        speaker: "Me",
        text: "It's strange but... there has to be an explanation for it.",
        bg: jailImage,
        sprite: susImage
    },
    { //47
        speaker: "Placeholder Name",
        text: "An explanation, like what?",
        bg: jailImage,
        sprite: susImage
    },
    { //48
        speaker: "Me",
        text: "Like maybe...",
        bg: jailImage,
        sprite: susImage,
        choices: [
            { text: "You did it!", nextIndex: 49, requiresItem: "Item 2" },
            { text: "Maybe you were framed?", nextIndex: 53, requiresItem: "Item 3" },
        ]
    },
    { //49
        speaker: "Me",
        text: "Like maybe... you did it!",
        bg: jailImage,
        sprite: susImage
    },
    { //50
        speaker: "Placeholder Name",
        text: "Mister attorney! How could you?! I thought you were trying to prove me innocent!",
        animation: "both",
        durations: {
            shake: 800,
            flashAlpha: 1500
        },
        autoAdvance: false,
        bg: jailImage,
        sprite: susImage
    },
    { //51
        speaker: "Me",
        text: "Heheh... yeah, I just... uh... thought I'd liven up the mood with a joke, is all.",
        bg: jailImage,
        sprite: susImage
    },
    { //52
        speaker: "Placeholder Name",
        text: "Well, I'm not laughing. What do those fingerprints mean?",
        bg: jailImage,
        sprite: susImage,
        jumpTo: 46
    },
    { //53
        speaker: "Me",
        text: "Maybe... you were framed?",
        bg: jailImage,
        sprite: susImage
    },
    { //54
        speaker: "Placeholder Name",
        text: "Framed?",
        bg: jailImage,
        sprite: susImage
    },
    { //55
        speaker: "Me",
        text: "What if the real culprit was someone who knew you? What if they gave you this bottle earlier to get your fingerprints on it, so they could frame you?",
        bg: jailImage,
        sprite: susImage
    },
    { //56
        speaker: "Me",
        text: "Do you remember seeing this bottle anywhere else?",
        bg: jailImage,
        sprite: susImage
    },
    { //57
        speaker: "Placeholder Name",
        text: "I... maybe... but, it couldn't have been...",
        bg: jailImage,
        sprite: susImage
    },
    { //58
        speaker: "Placeholder Name",
        text: "A-Anyway, did you find anything else?",
        bg: jailImage,
        sprite: susImage,
        choices: [
            { text: "I did, this poison", nextIndex: 43, requiresItem: "Item 2" },
            { text: "I did, this footprint", nextIndex: 59, requiresItem: "Item 3" },
        ]
    },
    { //59
        speaker: "Me",
        text: "Yeah, I did. This footprint.",
        bg: jailImage,
        sprite: susImage,
        showItem: "Item 3"
    },
    { //60
        speaker: "Me",
        text: "It's weird. It doesn't seem like it matches your shoes",
        bg: jailImage,
        sprite: susImage,
        showItem: "Item 3"
    },
    { //61
        speaker: "Placeholder Name",
        text: "It doesn't! I've never worn a pair of shoes with that kind of footprint.",
        bg: jailImage,
        sprite: susImage,
        showItem: "Item 3"
    },
    { //62
        speaker: "Me",
        text: "Strange. Do you know anyone with a pair of shoes that match this footprint?",
        bg: jailImage,
        sprite: susImage,
        showItem: "Item 3"
    },
    { //63
        speaker: "Placeholder Name",
        text: "I... I think so but... it couldn't be her.",
        bg: jailImage,
        sprite: susImage,
    },
    { //64
        speaker: "Placeholder Name",
        text: "A-Anyway, did you find anything else?",
        bg: jailImage,
        sprite: susImage,
        choices: [
            { text: "I did, this poison", nextIndex: 43, requiresItem: "Item 2" },
            { text: "I did, this footprint", nextIndex: 59, requiresItem: "Item 3" },
            { text: "Yeah, this lipstick", nextIndex: 65, requiresItem: "Item 5" }
        ]
    },
    { //65
        speaker: "Me",
        text: "Yes, I did. This lipstick",
        bg: jailImage,
        sprite: susImage,
        showItem: "Item 5"
    },
    { //66
        speaker: "Placeholder Name",
        text: "Where... where did you find that?",
        bg: jailImage,
        sprite: susImage,
        showItem: "Item 5",
        animation: "shake",
        duration: 600,
        autoAdvance: false
    },
    { //67
        speaker: "Me",
        text: "What, this?",
        bg: jailImage,
        sprite: susImage,
        showItem: "Item 5"
    },
    { //68
        speaker: "Me",
        text: "On the victim- your boyfriend's, body... It was-",
        bg: jailImage,
        sprite: susImage,
        showItem: "Item 5"
    },
    { //69
        speaker: "Placeholder name",
        text: "No...",
        bg: jailImage,
        sprite: susImage,
    },
    { //70
        speaker: "Placeholder name",
        text: "No no no...",
        bg: jailImage,
        sprite: susImage,
    },
    { //71
        speaker: "Me",
        text: "Are you... alright?",
        bg: jailImage,
        sprite: susImage,
    },
    { //72
        speaker: "Placeholder Name",
        text: "No no no... it... it couldn't be her.",
        bg: jailImage,
        sprite: susImage,
    },
    { //73
        speaker: "Me",
        text: "Couldn't be who?",
        bg: jailImage,
        sprite: susImage,
    },
    { //74
        speaker: "Placeholder Name",
        text: "NOOOOOOOO!",
        bg: jailImage,
        sprite: susImage,
        animation: "both",
        durations: {
            shake: 1500,
            flashAlpha: 1500
        },
        autoAdvance: false,
    },
    { //75
        bg: jailImage,
        sprite: susImage,
        animation: "sFadeOut, fadeOut",
        durations: 1500,
        hideInvButton: true,
        hideText: true
    },
    { //76
        speaker: "Me",
        text: "After the meltdown she threw, I knew I probably shouldn't ask any more questions.",
        bg: null,
        sprite: null,
        hideInvButton: true,
    },
    { //77
        speaker: "Me",
        text: 'Who was... "her?"',
        bg: null,
        sprite: null,
        hideInvButton: true,
    },
    { //78
        speaker: "Me",
        text: "Whoever she was, I bet she'd make a prime suspect.",
        bg: null,
        sprite: null,
        hideInvButton: true,
    },
    { //79
        speaker: "Me",
        text: "Now, I have to make sure Ms. Placeholder Name survives in court long enough for me to figure this mystery out.",
        bg: null,
        sprite: null,
        hideInvButton: true,
    },
    { //80
        text: "District court. Lobby #2",
        bg: null,
        sprite: null,
        hideInvButton: true,
    },
    { //81
        bg: lobbyImage,
        sprite: null,
        animation: "sFadeIn",
        duration: 800,
        hideInvButton: true,
        hideText: true
    },
    { //82
        speaker: "Me",
        text: "Alright, today's the big day. If I don't buy time today, she's screwed.",
        bg: lobbyImage,
        sprite: null,
    },
    { //83
        speaker: "Placeholder Name",
        text: "Mr. Attorney!",
        bg: lobbyImage,
        sprite: susImage,
        animation: "fadeIn",
        duration: 800,
        autoAdvance: false
    },
    { //84
        speaker: "Placeholder Name",
        text: "So... what happens today?",
        bg: lobbyImage,
        sprite: susImage,
    },
    { //85
        speaker: "Me",
        text: "Well, today I have to prove that there might have been another suspect.",
        bg: lobbyImage,
        sprite: susImage,
    },
    { //86
        speaker: "Me",
        text: "If I can do that, then we'll have more time to get to the bottom of this case.",
        bg: lobbyImage,
        sprite: susImage,
    },
    { //87
        speaker: "Placeholder Name",
        text: "I see...",
        bg: lobbyImage,
        sprite: susImage,
    },
    { //88
        speaker: "Me",
        text: 'By the way, you never told me who "she" was.',
        bg: lobbyImage,
        sprite: susImage,
    },
    { //89
        speaker: "Placeholder Name",
        text: '"She?"',
        bg: lobbyImage,
        sprite: susImage,
    },
    { //90
        speaker: "Me",
        text: "Oh come on, you freaked out about her yesterday, the least you can do is give me a name.",
        bg: lobbyImage,
        sprite: susImage,
    },
    { //91
        speaker: "Placeholder Name",
        text: "Oh... I see.",
        bg: lobbyImage,
        sprite: susImage,
    },
    { //92
        speaker: "Placeholder Name",
        text: "I... I can't give you a name.",
        bg: lobbyImage,
        sprite: susImage,
    },
    { //93
        speaker: "Me",
        text: "Why not?",
        bg: lobbyImage,
        sprite: susImage,
    },
    { //94
        speaker: "Placeholder Name",
        text: "Because she didn't do it. I know she didn't.",
        bg: lobbyImage,
        sprite: susImage,
    },
    { //95
        speaker: "Me",
        text: "...Whatever you say.",
        bg: lobbyImage,
        sprite: susImage,
    },
    { //96
        speaker: "Me",
        text: "Alright, it's time we head in.",
        bg: lobbyImage,
        sprite: susImage,
    },
    { //97
        bg: lobbyImage,
        sprite: susImage,
        hideInvButton: true,
        hideText: true,
        animation: "sFadeOut, fadeOut",
        duration: 1500
    },
    { //98
        text: "District court, courtroom #2",
        bg: null,
        sprite: null,
        hideInvButton: true
    },
    { //99
        bg: courtImage,
        sprite: null,
        hideInvButton: true,
        hideText: true,
        animation: "fadeIn",
        duration: 800
    },
    { //99
        speaker: "Judge",
        text: "Court is now in session for the trial of Placeholder Name.",
        bg: judgeImage,
        sprite: judImage,
    },
    { //100
        speaker: "Prosecutor",
        text: "The prosecution is ready, your honor.",
        bg: Image,
        sprite: judImage,
    },
];

function playSceneAnimation(scene) {
     isAnimating = true;
    const startTime = performance.now();
    const offscreenDist = canvas.width / 2 + 200;

    // SPLITS COMMA-SEPARATED ANIMATIONS INTO ARRAY LIST
    const anims = Array.isArray(scene.animation)
        ? scene.animation
        : scene.animation.split(",").map(a => a.trim());

        function getDur(name) {
        return (scene.durations && scene.durations[name]) || scene.duration || 1000;
    }
    
    const maxDuration = Math.max(...anims.map(name => getDur(name)));

    if (anims.includes("sFadeIn") || anims.includes("sFadeOut")) {
        animState.sceneFadeActive = true;
    }
    if (anims.includes("fadeIn")) animState.spriteAlpha = 0;
    if (anims.includes("fadeOut")) animState.spriteAlpha = 1;
    if (anims.includes("slideInLeft")) animState.spriteOffsetX = -offscreenDist;
    if (anims.includes("slideInRight")) animState.spriteOffsetX = offscreenDist;

    function animateFrame(now) {
        const elapsed = now - startTime;
        
        function getProgress(name) {
           return Math.min(elapsed / getDur(name), 1)
        };

         // SLIDE-INS
        if (anims.includes("slideInLeft")) {
            const p = getProgress("slideInLeft");
            const easeOut = 1 - Math.pow(1 - p, 3);
            animState.spriteOffsetX = -offscreenDist * (1 - easeOut);
        } else if (anims.includes("slideInRight")) {
            const p = getProgress("slideInRight");  
            const easeOut = 1 - Math.pow(1 - p, 3); 
            animState.spriteOffsetX = offscreenDist * (1 - easeOut);
        }
        // SPRITE OPACITY ANIMATION
        if (anims.includes("fadeIn")) {
            animState.spriteAlpha = getProgress("fadeIn");
        } else if (anims.includes("fadeOut")) {
            animState.spriteAlpha = 1 - getProgress("fadeOut");
        }
        // SCREEN OPACITY ANIMATION
        if (anims.includes("sFadeIn")) {
            animState.sceneAlpha = 1 - getProgress("sFadeIn");
        } else if (anims.includes("sFadeOut")) {
            animState.sceneAlpha = getProgress("sFadeOut");
        }
        // SCREEN SHAKE
        if (anims.includes("shake") || anims.includes("both")) {
            const p = anims.includes("shake") ? getProgress("shake") : getProgress("both");
            const intensity = 12 * (1 - p);
            animState.shakeX = (Math.random() - 0.5) * intensity;
            animState.shakeY = (Math.random() - 0.5) * intensity;
        }
        // FLASH
        if (anims.includes("flash") || anims.includes("both")) {
            const p = anims.includes("flash") ? getProgress("flash") : getProgress("both");
            animState.flashAlpha = 1 - p; 
        }
        
        render();

         if (elapsed < maxDuration) {
            requestAnimationFrame(animateFrame);
        } else {
            // RESET
            animState.shakeX = 0;
            animState.shakeY = 0;
            animState.flashAlpha = 0;
            animState.spriteOffsetX = 0;
            if (!anims.includes("fadeOut")) animState.spriteAlpha = 1;
            animState.sceneAlpha = 1;
            animState.sceneFadeActive = false;
            isAnimating = false;

            if (scene.autoAdvance !== false && currentIndex < script.length - 1) {
                const nextIndex = scene.jumpTo !== undefined ? scene.jumpTo : currentIndex + 1;
                goToScene(nextIndex);
            } else {
                render();
            }
        }
    }
    requestAnimationFrame(animateFrame);
}

// TYPEWRITER
function startTypewriter(fullText) {
    clearInterval(typewriterTimer);
    const safeText = fullText || "";

    if (safeText.length === 0) {
        isTyping = false;
        return;
    }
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
    displayedChars = (investigationMessage || script[currentIndex].text || "").length;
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
    if (script[currentIndex].hideInvButton) return;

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
    const boxHeight = 180;
    const boxY = canvas.height - boxHeight - 50;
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
    const spriteSize = 200;
    const spriteX = (canvas.width - spriteSize) / 2.5 + animState.spriteOffsetX;
    const spriteY = canvas.height - boxHeight - spriteSize - 200;
    
    if (currentScene.sprite && currentScene.sprite.complete) {
        ctx.save();
        ctx.globalAlpha = animState.spriteAlpha;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(
            currentScene.sprite,
            0, 0, 32, 32,
            spriteX,
            spriteY,
            spriteSize * 1.5,
            spriteSize * 3);
        ctx.restore();
    }
        
    // CLICKABLE ITEMS IN SCENE
    activeSceneItems = [];
    if (currentScene.investigateItems) {
        currentScene.investigateItems.forEach(obj => {
            // SKIP ALREADY HELD ITEMS
            if (collectedEvidence.includes(obj.id)) return;

            activeSceneItems.push(obj);

            const itemData = itemDatabase[obj.itemKey];

            if (itemData && itemData.icon && itemData.icon.complete && itemData.icon.naturalWidth > 0) {
             ctx.drawImage(itemData.icon, obj.x, obj.y, obj.width, obj.height);
            } else {
                ctx.fillStyle = "#0044ff";
                ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
            }
        })
    }
    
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
        const cardY = boxY - cardH - 10;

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

    if (!currentScene.hideText || investigationMessage !== null) {
        // DRAW TEXT BOX
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(40, boxY, canvas.width - 80, boxHeight);
        ctx.strokeStyle = "white";
        ctx.lineWidth = 4;
        ctx.strokeRect(40, boxY, canvas.width - 80, boxHeight);
        
        if (currentScene.speaker) {
            // DRAW SPEAKER
            ctx.fillStyle = "#ffd700";
            ctx.font = "bold 24px Arial";
            ctx.textAlign = "left";
            ctx.fillText(currentScene.speaker, 60, boxY + 40);
        }
        
        const dialogueText = investigationMessage || currentScene.text;
        if (dialogueText) {
            // DRAW DIALOGUE TEXT (Typewriter sliced)
            ctx.fillStyle = "white";
            ctx.font = "20px Arial";
            const visibleText = dialogueText.slice(0, displayedChars);
            wrapText(visibleText, 60, boxY + 80, canvas.width - 120, 28);
        }
    }
        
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
        } else if (
            currentIndex < script.length - 1 &&
            (!currentScene.hideText || investigationMessage !== null)
        ) {
            ctx.fillStyle = "white";
            ctx.font = "18px Arial";
            ctx.textAlign = "right";
            ctx.fillText("Click or press ENTER/SPACE to continue...", canvas.width - 70, boxY + boxHeight + 30);
        }
    }
    
    ctx.restore()
    
    if (animState.sceneFadeActive) {
        ctx.fillStyle = `rgba(0, 0, 0, ${animState.sceneAlpha})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    if (animState.flashAlpha > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${animState.flashAlpha})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // DRAW INVENTORY OVERLAY AND BUTTON
    drawInventoryModal();
    drawInvButton();
}

// SCENE ADVANCEMENT AND INVENTORY MANAGEMENT
function goToScene(index) {
    currentIndex = index;
    const scene = script[currentIndex];
    investigationMessage = null;
    investigationMessageType = null;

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
    if (isAnimating || inventoryVisible) return;

    // ALLOW CLICKING TO ADVANCE TYPE
    if (isTyping) {
        finishTypewriter();
        return;
    }

    const currentScene = script[currentIndex];
    if (currentScene.investigateItems) {
        if (investigationMessageType === "pickup") {
            if (activeSceneItems.length > 0) {
                investigationMessage = null;
                investigationMessageType = null;
                displayedChars = 0;
                currentScene.hideText = true;
                render();
            } else {
                investigationMessage = currentScene.investigationComplete
                investigationMessageType = "complete";
                startTypewriter(investigationMessage);
            }
            return;
        }

        if (investigationMessageType === "complete") {
            investigationMessage = null;
            investigationMessageType = null;
            currentScene.hideText = false;
        } else if (activeSceneItems.length > 0) {
            return;
        }
    }

    if (activeChoiceBoxes.length > 0) return;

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
        !script[currentIndex].hideInvButton &&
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

    for (let o of activeSceneItems) {
        if (
            mouseX >= o.x &&
            mouseX <= o.x + o.width &&
            mouseY >= o.y &&
            mouseY <= o.y + o.height
        ) { //MAKES IT DISAPPEAR FROM SCENE
            collectedEvidence.push(o.id);

            // ADDS TO INVENTORY
            if (!inventory.includes(o.itemKey)) {
                inventory.push(o.itemKey);
                selectedItemIndex = inventory.length - 1;
            }

            // PICKUP MESSAGE
            const itemData = itemDatabase[o.itemKey];
            const itemName = itemData ? itemData.name : o.itemKey;
            investigationMessage = o.pickupText || `${itemName} added to inventory.`;
            investigationMessageType = "pickup";
            startTypewriter(investigationMessage);
            render();
            return;
        }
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
crimeImage.onload = render;
jailImage.onload = render;
lobbyImage.onload = render;
courtImage.onload = render;
judgeImage.onload = render;
susImage.onload = render;
judImage.onload = render;
prosImage.onload = render;
detImage.onload = render;
invImage.onload = render;

// INITIAL RENDER
goToScene(0);