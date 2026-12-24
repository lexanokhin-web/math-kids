import { gamePicture } from '../../data/pictures';

/** Toy scene of a game, `id` is the path of the game */
const GameArt = ({ id }: { id: string }) => <span className="game-art"><img src={gamePicture(id)} alt="" width={384} height={256} loading="lazy" draggable={false} /></span>;

export default GameArt;
