import { context, reddit } from '@devvit/web/server';

export const createPost = async () => {
  const { subredditName } = context;
  if (!subredditName) {
    throw new Error('subredditName is required');
  }

  return await reddit.submitCustomPost({
    splash: {
      appDisplayName: 'tic-tac-toe-489',
    },
    subredditName: subredditName,
    title: 'tic-tac-toe-489',
  });
};
