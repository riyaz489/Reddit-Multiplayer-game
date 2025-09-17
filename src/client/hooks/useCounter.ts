import type { InitResponse } from '../../shared/types/api';

const init = async () => {
      try {
        const res = await fetch('/api/init');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: InitResponse = await res.json();
        if (data.type !== 'init') throw new Error('Unexpected response');
        console.log(data.tiles);
        return data
        
      } catch (err) {
        console.error('Failed to init counter', err);
      }
    };
    


const update = async (data) => {
  console.log(data);
      console.log(typeof(JSON.stringify(data)))
      try {
        const res = await fetch('/api/moves', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      } catch (err) {
        console.error(`Failed to send tiles to server`, err);
      }
    }
const reset = async()=>{
  try {
        const res = await fetch('/api/reset', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      } catch (err) {
        console.error(`Failed to send tiles to server`, err);
      }
}
export {init, update, reset}