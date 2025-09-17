export type InitResponse = {
  type: 'init';
  postId: string;
  tiles: Array<string>;
  state: string;
  turn: string;
  strike: string ;
};

export type MoveReq = {
  currentMove: number;
  turn: string;
}

export type Move = {
  type: 'moves';
  postId: string;
  tiles: string;
  state: string;
  turn: string;
  strike: string ;
  isBomb: boolean;
  isTreasure: boolean;
}

export const GameState = {
  playerXWins: '0',
  playerOWins: '1',
  draw: '2',
  inProgress: '3',
};

export const PLAYER_X = "X"
export const PLAYER_O = "O";