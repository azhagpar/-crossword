function crosswordSolver(puzzle, words) {
  if (typeof puzzle !== 'string' || !Array.isArray(words)) {
    console.log('Error');
    return;
  }

  if (words.some(w => typeof w !== 'string')) {
    console.log('Error');
    return;
  }

  if (new Set(words).size !== words.length) {
    console.log('Error');
    return;
  }

  if (/[^0-9.\n]/.test(puzzle) || /[3-9]/.test(puzzle)) {
    console.log('Error');
    return;
  }

  const grid = puzzle.split('\n').map(row => row.split(''));
  const numRows = grid.length;
  const numCols = grid[0].length;

  if (grid.some(row => row.length !== numCols)) {
    console.log('Error');
    return;
  }

  let digitSum = 0;
grid.forEach(row => row.forEach(v => {
  if (/[1-9]/.test(v)) digitSum += parseInt(v);
}));
if (digitSum !== words.length) {
  console.log('Error');
  return;
}

  const slots = [];

  for (let r = 0; r < numRows; r++) {
    for (let c = 0; c < numCols; c++) {
      if (!/[0-9]/.test(grid[r][c])) continue;

      const leftBlocked = c === 0 || grid[r][c - 1] === '.';
      if (leftBlocked && c + 1 < numCols && grid[r][c + 1] !== '.') {
        const cells = [];
        let col = c;
        while (col < numCols && grid[r][col] !== '.') {
          cells.push([r, col]);
          col++;
        }
        if (cells.length >= 2) {
          slots.push({ direction: 'H', cells, length: cells.length });
        }
      }

      const topBlocked = r === 0 || grid[r - 1][c] === '.';
      if (topBlocked && r + 1 < numRows && grid[r + 1][c] !== '.') {
        const cells = [];
        let row = r;
        while (row < numRows && grid[row][c] !== '.') {
          cells.push([row, c]);
          row++;
        }
        if (cells.length >= 2) {
          slots.push({ direction: 'V', cells, length: cells.length });
        }
      }
    }
  }

  if (slots.length !== words.length) {
    console.log('Error');
    return;
  }

  let workGrid = grid.map(row => [...row]);
  let solutionsCount = 0;
  let finalGrid = null;

  function canPlace(slot, word) {
    if (slot.length !== word.length) return false;
    return slot.cells.every(([r, c], i) => {
      const current = workGrid[r][c];
      return /[0-9]/.test(current) || current === word[i];
    });
  }

  function placeWord(slot, word) {
    const backup = [];
    slot.cells.forEach(([r, c], i) => {
      backup.push({ r, c, prev: workGrid[r][c] });
      workGrid[r][c] = word[i];
    });
    return backup;
  }

  function removeWord(backup) {
    backup.forEach(({ r, c, prev }) => {
      workGrid[r][c] = prev;
    });
  }

  function solve(slotIndex, usedWords) {
    if (slotIndex === slots.length) {
      solutionsCount++;
      if (solutionsCount === 1) {
        finalGrid = workGrid.map(row => [...row]);
      }
      return;
    }

    const slot = slots[slotIndex];

    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      if (usedWords.has(word)) continue;
      if (!canPlace(slot, word)) continue;

      const backup = placeWord(slot, word);
      usedWords.add(word);

      solve(slotIndex + 1, usedWords);

      if (solutionsCount > 1) return;

      usedWords.delete(word);
      removeWord(backup);
    }
  }

  solve(0, new Set());

  if (solutionsCount !== 1 || finalGrid === null) {
    console.log('Error');
    return;
  }

  console.log(finalGrid.map(row => row.join('')).join('\n'));
}

const emptyPuzzle = `2001
0..0
1000
0..0`
const words = ['casa', 'alan', 'ciao', 'anta']

crosswordSolver(emptyPuzzle, words);