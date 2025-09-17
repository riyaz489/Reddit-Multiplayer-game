import { GameState} from "../../shared/types/api";

function GameOver({ gameState }) {
  switch (gameState) {
    case GameState.inProgress:
      return <></>
    case GameState.playerOWins:
      return <div className="game-over">Web Wins</div>;
    case GameState.playerXWins:
      return <div className="game-over">Wick Wins</div>;
    case GameState.draw:
      return <div className="game-over">Draw</div>;
    default:
      return <></>
  }
}

export default GameOver;
