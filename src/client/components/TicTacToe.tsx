import { useState, useEffect } from "react";
import Board from "./Board";
import GameOver from "./GameOver";
import { GameState, PLAYER_O, PLAYER_X, Move } from "../../shared/types/api";
import Reset from "./Reset";
import gameOverSoundAsset from "../sounds/game_over.wav";
import clickSoundAsset from "../sounds/click.wav";
import x from "../public/x.gif";
import y from "../public/y.gif";
import expl from "../public/explosion.gif";
import bomb from "../public/bomb.gif";
import { init, update, reset } from "../hooks/useCounter";

import { connectRealtime } from '@devvit/web/client';
import { JsonValue } from "@devvit/web/shared";




const gameOverSound = new Audio(gameOverSoundAsset);
gameOverSound.volume = 0.2;
const clickSound = new Audio(clickSoundAsset);
clickSound.volume = 0.5;







function TicTacToe() {
  const [tiles, setTiles] = useState(Array(16).fill(null));
  const [playerTurn, setPlayerTurn] = useState(PLAYER_X);
  const [strikeClass, setStrikeClass] = useState<String|null>(null);
  const [gameState, setGameState] = useState(GameState.inProgress);
  const [isReady, setIsReady] = useState(true);
  // Interactive post with form


  // preloaing images to avoid glitch at playtime
  useEffect(() => {

    if (x && y) {
      const x1 = new Image()
      const y1 = new Image()
      const explosion = new Image()
      const b1 = new Image()

      x1.src = x
      y1.src = y
      explosion.src = expl
      b1.src = bomb
    }
  }, [x, y])


  useEffect(() => {
    if (gameState !== GameState.inProgress) {
      gameOverSound.play();
    }
  }, [gameState])
  useEffect(() => {


    // setting intial data from other game
    init().then(result => {
      if (result) {
        if (result.tiles && result.tiles.length > 0) {
          console.log('init results setting')
          console.log(result);
          setTiles(result.tiles);
        }
        setGameState(result.state)
        setPlayerTurn(result.turn)
        setStrikeClass(result.strike)
        setIsReady(true)
      }
    });
    // setting websockt for realtime updates
    connectRealtime({
      channel: 'wick-vs-web',
      onConnect: (channel) => {
        console.log(`Connected to ${channel}`);
      },
      onDisconnect: (channel) => {
        console.log(`Disconnected from ${channel}`);
      },
      onMessage: (data: Move) => {
        console.log('Received message:', data);
        if (data) {


          if (data.isBomb) {

            const overlay = document.getElementById('explosion-overlay');
            // const image = document.getElementById('explosion-img');
            if (overlay) {
              overlay.style.display = 'flex';
              setTimeout(() => {
                overlay.style.display = 'none';
              }, 3000)

            }


          }

          if (data.isTreasure) {
            const overlay = document.getElementById('tsmsg-overlay');
            if (overlay) {
              overlay.style.display = 'flex';
            }
          }
          console.log(data['tiles']);
          setTiles(JSON.parse(data['tiles']));
          setGameState(data.state);
          setPlayerTurn(data.turn);
          setStrikeClass(data.strike == 'null' ? JSON.parse(data.strike) : data.strike)
          setIsReady(true)
        }

      },
    })


  }, [])
  const handleTileClick = (index: number) => {
    if (!isReady) {
      return;
    }
    if (gameState !== GameState.inProgress) {
      return;
    }

    if (tiles[index] !== null) {
      return;
    }
    clickSound.play();
    setIsReady(false)
    //post request
    update({
      turn: playerTurn,
      currentMove: index,

    })
  };

  const handleReset = () => {
    reset()
  };



  return (
    <div>
      <h1>Wick vs Web</h1>
      <Board
        playerTurn={playerTurn}
        tiles={tiles}
        onTileClick={handleTileClick}
        strikeClass={strikeClass}
      />
      <div id="tsmsg-overlay">
        <div id="tsmsg">
          You win treasure🎉!!! <br></br><br></br> make an extra move !
          <button onClick={() => {
            const overlay = document.getElementById('tsmsg-overlay');
            if (overlay) {
              overlay.style.display = 'none';
            }
          }}>OK</button>
        </div>
      </div>
      <div id="explosion-overlay">
        <img id="explosion-img" src={expl} />
      </div>

      <GameOver gameState={gameState} />

      <Reset gameState={gameState} onReset={handleReset} />
    </div>
  );
}

export default TicTacToe;
