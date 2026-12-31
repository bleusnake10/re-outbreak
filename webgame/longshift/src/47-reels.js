/* where every shot sits on its sheet of film: [sheet, first frame, frames, frames a second, played there and back, how bright each frame is]. Made by tools/film.mjs */
const REELS = {
  wall: [0,0,24,10,0,'cccccccccccdcccdddcddddd'],
  face: [0,24,14,6,1,'ffeffeffeffefe'],
  window: [0,38,14,6,1,'eeeeeeeeeeeeee'],
  lamp: [0,52,13,6,0,'iiiiijlkkkkkk'],
  door: [0,65,20,9,0,'cccccccccccccccccccb'],
  two: [0,85,14,7,1,'ghgghgggggghgg'],
  boat: [0,99,10,5,1,'gggggggggg'],
  alone: [0,109,8,6,1,'bbbbbbab'],
  dead: [0,117,12,6,1,'bcbbccbccbcc'],
  card0: [1,0,1,1,0,'8'],
  card1: [1,1,1,1,0,'7'],
  card2: [1,2,1,1,0,'8'],
  run: [1,3,12,10,0,'999999999999'],
  scream: [1,15,8,9,1,'gggggggg'],
  trench: [1,23,24,9,0,'llllllllllllllllllllllll'],
  rows: [1,47,14,6,0,'mmmmllllllllll'],
  hand: [1,61,14,7,0,'gggggggggggggg'],
  lens: [1,75,18,9,0,'lllllmmmmlllllllll']
};
