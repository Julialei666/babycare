import {gameOptionsForAge} from './complementary-data.mjs';
import {rankPantry,normalizePantry} from './pantry-data.mjs';
export function pantryOptions(months,days,pantry){return rankPantry(gameOptionsForAge(months,days),normalizePantry(pantry));}
