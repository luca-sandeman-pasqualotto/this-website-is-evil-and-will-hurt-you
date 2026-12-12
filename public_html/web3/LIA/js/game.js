const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d");
canvas.width = document.documentElement.clientWidth;
canvas.height = document.documentElement.clientHeight;
document.querySelector("#gameBox").appendChild(canvas);

// SPRITES
let bgImage = new Image();
bgImage.src = "img/background.png";

let chImage = new Image();
chImage.src = "img/placeholder_char1.png";

//  CONTROLS



const init = function () { 

}