// Tic-Tac-Toe with PvP and PvC (Minimax AI)
const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const newBtn = document.getElementById('newBtn');
const modeSelect = document.getElementById('mode');

let board; // array of 9 cells: 'X'|'O'|null
let currentPlayer; // 'X' or 'O'
let gameOver = true;
let vsAI = false;

// winning combos
const wins = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

function createBoard(){
  boardEl.innerHTML = '';
  for(let i=0;i<9;i++){
    const cell = document.createElement('button');
    cell.className = 'cell';
    cell.dataset.idx = i;
    cell.setAttribute('aria-label', 'cell ' + (i+1));
    cell.addEventListener('click', onCellClick);
    boardEl.appendChild(cell);
  }
}

function startGame(){
  board = Array(9).fill(null);
  currentPlayer = 'X';
  gameOver = false;
  vsAI = modeSelect.value === 'pvc';
  statusEl.textContent = vsAI ? 'Mode: Play vs AI — You are X' : 'Mode: 2 Players — X goes first';
  updateBoardUI();
  if(vsAI && currentPlayer === 'O') aiMove();
}

function updateBoardUI(){
  const cells = boardEl.querySelectorAll('.cell');
  cells.forEach((el, i) => {
    el.textContent = board[i] || '';
    el.classList.toggle('disabled', !!board[i] || gameOver);
    el.classList.remove('win-highlight');
  });
}

function onCellClick(e){
  if(gameOver) return;
  const idx = Number(e.currentTarget.dataset.idx);
  if(board[idx]) return;
  makeMove(idx, currentPlayer);
  if(!gameOver && vsAI){
    // AI plays as 'O'
    setTimeout(()=> {
      if(!gameOver) aiMove();
    }, 220);
  }
}

function makeMove(idx, player){
  board[idx] = player;
  const winner = checkWinner(board);
  if(winner){
    gameOver = true;
    highlightWin(winner.line);
    statusEl.textContent = winner.player === 'draw' ? "It's a draw!" : (winner.player + ' wins! 🎉');
  } else {
    currentPlayer = player === 'X' ? 'O' : 'X';
    statusEl.textContent = (vsAI && currentPlayer === 'O') ? "AI is thinking..." : (currentPlayer + "'s turn");
  }
  updateBoardUI();
}

function highlightWin(line){
  if(!line) return;
  line.forEach(i=>{
    const el = boardEl.querySelector('.cell[data-idx="' + i + '"]');
    if(el) el.classList.add('win-highlight');
  });
}

function checkWinner(bd){
  for(const line of wins){
    const [a,b,c] = line;
    if(bd[a] && bd[a] === bd[b] && bd[a] === bd[c]){
      return {player: bd[a], line};
    }
  }
  if(bd.every(Boolean)){
    return {player: 'draw', line: null};
  }
  return null;
}

// ----- Minimax AI -----
function aiMove(){
  // AI is 'O', human is 'X'
  const best = minimax(board.slice(), 'O');
  if(best && typeof best.index === 'number'){
    makeMove(best.index, 'O');
  }
}

function minimax(newBoard, player){
  const huPlayer = 'X';
  const aiPlayer = 'O';
  const availSpots = newBoard.map((v,i)=> v? null : i).filter(v=>v!==null);

  const winner = checkWinner(newBoard);
  if(winner){
    if(winner.player === aiPlayer) return {score: 10};
    else if(winner.player === huPlayer) return {score: -10};
    else return {score: 0};
  }

  const moves = [];
  for(let i=0;i<availSpots.length;i++){
    const idx = availSpots[i];
    const move = {};
    move.index = idx;
    newBoard[idx] = player;

    if(player === aiPlayer){
      const result = minimax(newBoard, huPlayer);
      move.score = result.score;
    } else {
      const result = minimax(newBoard, aiPlayer);
      move.score = result.score;
    }

    newBoard[idx] = null;
    moves.push(move);
  }

  // choose best move
  let bestMove;
  if(player === aiPlayer){
    let bestScore = -Infinity;
    moves.forEach(m => { if(m.score > bestScore) { bestScore = m.score; bestMove = m; } });
  } else {
    let bestScore = Infinity;
    moves.forEach(m => { if(m.score < bestScore) { bestScore = m.score; bestMove = m; } });
  }
  return bestMove;
}

// Initialize UI
createBoard();
newBtn.addEventListener('click', startGame);
modeSelect.addEventListener('change', ()=> {
  // start fresh when mode changes
  startGame();
});

// start default
startGame();
