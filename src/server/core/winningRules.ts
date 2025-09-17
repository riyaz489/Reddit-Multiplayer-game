export const winningCombinations = [
  // Rows (4 rows, each has 2 possible 3-in-a-row sequences)
  { combo: [0, 1, 2], strikeClass: "strike-row-1-a" },
  { combo: [1, 2, 3], strikeClass: "strike-row-1-b" },

  { combo: [4, 5, 6], strikeClass: "strike-row-2-a" },
  { combo: [5, 6, 7], strikeClass: "strike-row-2-b" },

  { combo: [8, 9, 10], strikeClass: "strike-row-3-a" },
  { combo: [9, 10, 11], strikeClass: "strike-row-3-b" },

  { combo: [12, 13, 14], strikeClass: "strike-row-4-a" },
  { combo: [13, 14, 15], strikeClass: "strike-row-4-b" },

  // Columns (4 columns, each has 2 possible 3-in-a-row sequences)
  { combo: [0, 4, 8], strikeClass: "strike-col-1-a" },
  { combo: [4, 8, 12], strikeClass: "strike-col-1-b" },

  { combo: [1, 5, 9], strikeClass: "strike-col-2-a" },
  { combo: [5, 9, 13], strikeClass: "strike-col-2-b" },

  { combo: [2, 6, 10], strikeClass: "strike-col-3-a" },
  { combo: [6, 10, 14], strikeClass: "strike-col-3-b" },

  { combo: [3, 7, 11], strikeClass: "strike-col-4-a" },
  { combo: [7, 11, 15], strikeClass: "strike-col-4-b" },

  // Diagonals ↘ (left-top to right-bottom, each has 2 possible 3-in-a-row)
  { combo: [0, 5, 10], strikeClass: "strike-diagonal-1-a" },
  { combo: [1, 6, 11], strikeClass: "strike-diagonal-1-b" },

  { combo: [4, 9, 14], strikeClass: "strike-diagonal-2-a" },
  { combo: [5, 10, 15], strikeClass: "strike-diagonal-2-b" },

  // Diagonals ↙ (right-top to left-bottom, each has 2 possible 3-in-a-row)
  { combo: [2, 5, 8], strikeClass: "strike-diagonal-3-a" },
  { combo: [3, 6, 9], strikeClass: "strike-diagonal-3-b" },

  { combo: [6, 9, 12], strikeClass: "strike-diagonal-4-a" },
  { combo: [7, 10, 13], strikeClass: "strike-diagonal-4-b" },

];


