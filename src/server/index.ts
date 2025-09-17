import express from 'express';
import { InitResponse,MoveReq, Move, GameState, PLAYER_O, PLAYER_X } from '../shared/types/api';
import {winningCombinations} from './core/winningRules';
import { redis, reddit, createServer, context, getServerPort } from '@devvit/web/server';
import { createPost } from './core/post';
import { realtime } from '@devvit/web/server';


const app = express();
const getRandomIndex = (len: number) => Math.floor(Math.random() * len)

const setSurprices = (tiles: Array<null | string>) => {
  const keys = [...tiles.keys()]
  let b1 = getRandomIndex(keys.length)
  const bomb1 = keys[b1]
  keys.splice(b1, 1)
  b1 = getRandomIndex(keys.length)
  const bomb2 = keys[b1]
  keys.splice(b1, 1)
  b1 = getRandomIndex(keys.length)
  const treasure = keys[b1]
  if (bomb1 && bomb2)
    redis.set('bombs', JSON.stringify([bomb1, bomb2]))
  if (treasure)
    redis.set('treasure', JSON.stringify([treasure]))

}
// Middleware for JSON body parsing
app.use(express.json());
// Middleware for URL-encoded body parsing
app.use(express.urlencoded({ extended: true }));
// Middleware for plain text body parsing
app.use(express.text());

const router = express.Router();

function checkWinner(tiles: Array<string | null>): [string, string] {
  let sc: string = String(null);
  let state: string = '3'
  for (const { combo, strikeClass } of winningCombinations) {
    const tileValue1 = tiles[combo[0]];
    const tileValue2 = tiles[combo[1]];
    const tileValue3 = tiles[combo[2]];

    if (
      tileValue1 !== null &&
      tileValue1 === tileValue2 &&
      tileValue1 === tileValue3
    ) {
      sc = strikeClass;
      if (tileValue1 === PLAYER_X) {
        state = GameState.playerXWins;
      } else {
        state = GameState.playerOWins;
      }
      return [state, sc];
    }
  }

  const areAllTilesFilledIn = tiles.every((tile: string | null) => tile !== null);
  if (areAllTilesFilledIn) {
    state = GameState.draw;
  }
  return [state, sc]
}
router.get<{ postId: string }, InitResponse | { status: string; message: string }>(
  '/api/init',
  async (_req, res): Promise<void> => {
    const { postId } = context;

    if (!postId) {
      console.error('API Init Error: postId not found in devvit context');
      res.status(400).json({
        status: 'error',
        message: 'postId is required but missing from context',
      });
      return;
    }

    try {
      let moves: Array<string> = []
      if (await redis.get('moves')) {
        const t = await redis.get('moves')

        moves = JSON.parse(t ? t : '[]');
        if (moves.length == 0 || moves.every(x => x == null)) {
          // if game at start state.
          // set new suprices
          setSurprices(Array(16).fill(null))
        }
      }
      res.json({
        type: 'init',
        postId: postId,
        tiles: moves,
        state: await redis.get('state') ? String(await redis.get('state')) : GameState.inProgress,
        turn: await redis.get('turn') ? String(await redis.get('turn')) : PLAYER_X,
        strike: await redis.get('strike') ? String(await redis.get('strike')) : String(null)
      });
    } catch (error) {
      console.error(`API Init Error for post ${postId}:`, error);
      let errorMessage = 'Unknown error during initialization';
      if (error instanceof Error) {
        errorMessage = `Initialization failed: ${error.message}`;
      }
      res.status(400).json({ status: 'error', message: errorMessage });
    }
  }
);



router.post<{}, Move | { status: string; message: string }>(
  '/api/moves',
  async (_req, res): Promise<void> => {
    const { postId } = context;
    const body:MoveReq = _req.body
    if (!postId) {
      console.error('API tiles setting Error: postId not found in devvit context');
      res.status(400).json({
        status: 'error',
        message: 'postId is required but missing from context',
      });
      return;
    }

    try {
      const username = await reddit.getCurrentUsername();
      let strike: string = String(null);
      let state: string = GameState.inProgress;
      let moves = await redis.get('moves');
      moves = moves ? JSON.parse(moves) : [];
      //game logic
      console.log('chekcing surprise')
      const isBomb = JSON.parse(String(await redis.get('bombs') ? await redis.get('bombs') : '[]')).includes(body.currentMove);
      const isTreasure = JSON.parse(String(await redis.get('treasure') ? await redis.get('treasure') : '[]')).includes(body.currentMove);;

      if (isBomb) {
        moves[body.currentMove] = 'Bomb';
        if (body.turn == 'X') {
          state = GameState.playerOWins
        }
        else {
          state = GameState.playerXWins
        }
      } else {
        moves[body.currentMove] = body.turn;
        [state, strike] = checkWinner(moves)
      }
      if (!isTreasure) {
        if (body.turn === 'X') {
          body.turn = 'O'
        }
        else {
          body.turn = 'X'
        }
      }


      await redis.set('moves', JSON.stringify(moves))
      await redis.set('state', state)
      await redis.set('turn', body.turn)
      await redis.set('strike', String(strike))

      // Send a message to a channel
      await realtime.send('wick-vs-web', {
        type: 'moves',
        userId: username ?? 'anonymous',
        tiles: JSON.stringify(moves),
        state: state,
        turn: body.turn,
        strike: strike,
        isBomb: isBomb,
        isTreasure: isTreasure
      });
      res.json({
        type: 'moves',
        postId: postId,
        tiles: JSON.stringify(moves),
        state: state,
        turn: body.turn,
        strike: strike,
        isBomb: isBomb,
        isTreasure: isTreasure
      });
    } catch (error) {
      console.error(`Error for post ${postId}:`, error);
      let errorMessage = 'Unknown error during initialization';
      if (error instanceof Error) {
        errorMessage = `Setting moves failed: ${error.message}`;
      }
      res.status(400).json({ status: 'error', message: errorMessage });
    }
  }
);


// reset api
router.get('/api/reset', async (_req, res): Promise<void> => {
  try {
    const { postId } = context;

    await redis.set('moves', JSON.stringify(Array(16).fill(null)))
    await redis.set('state', GameState.inProgress)
    await redis.set('turn', PLAYER_X)
    await redis.set('strike', String(null))
    setSurprices(Array(16).fill(null))

    const username = await reddit.getCurrentUsername();

    await realtime.send('wick-vs-web', {
      type: 'moves',
      userId: username ?? 'anonymous',
      tiles: String(await redis.get('moves')),
      state: String(await redis.get('state')),
      turn: String(await redis.get('turn')),
      strike: String(await redis.get('strike')),
      isBomb: false,
      isTreasure: false
    });




    res.json({
      type: 'reset',
      post: postId,
      status: 'ok',

    });
  } catch (error) {
    console.error(`API Init Error for post ${postId}:`, error);
    let errorMessage = 'Unknown error during initialization';
    if (error instanceof Error) {
      errorMessage = `Initialization failed: ${error.message}`;
    }
    res.status(400).json({ status: 'error', message: errorMessage });
  }
})


router.post('/internal/on-app-install', async (_req, res): Promise<void> => {
  try {
    const post = await createPost();

    res.json({
      status: 'success',
      message: `Post created in subreddit ${context.subredditName} with id ${post.id}`,
    });
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    res.status(400).json({
      status: 'error',
      message: 'Failed to create post',
    });
  }
});

router.post('/internal/menu/post-create', async (_req, res): Promise<void> => {
  try {
    const post = await createPost();

    res.json({
      navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`,
    });
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    res.status(400).json({
      status: 'error',
      message: 'Failed to create post',
    });
  }
});


// Use router middleware
app.use(router);

// Get port from environment variable with fallback
const port = getServerPort();

const server = createServer(app);
server.on('error', (err) => console.error(`server error; ${err.stack}`));
server.listen(port);

