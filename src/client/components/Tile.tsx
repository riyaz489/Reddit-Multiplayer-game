import x from "../public/x.gif";
import y from "../public/y.gif";
import bomb from "../public/bomb.gif";

function Tile({ className, value, onClick, playerTurn }) {
  let hoverClass = null;
  if (value == null && playerTurn != null) {
    hoverClass = `${playerTurn.toLowerCase()}-hover`;
  }
  const getTileDetail = (value: string) =>{
      if (value == 'X'){
        return ['Wick', x]
      }
      if (value == 'O'){
        return ['Web', y]
      }
      if (value == 'Bomb'){
        return ['Bomb', bomb]
      }
  }

  return (
    <div onClick={onClick} className={`tile ${className} ${hoverClass}`}>
      {value && <img className={"tile-image-"+value} src={getTileDetail(value)[1]} alt= {getTileDetail(value)[0]} />}

    </div>
  );
}

export default Tile;
