export const assets = {
 fridge:'/models/fridge.glb', cabinets:'/models/cabinets.glb', shelf:'/models/shelf.glb',
 chair:'/models/chair.glb', bottles:'/models/bottles.glb', bowl:'/models/bowl.glb', plant:'/models/plant.glb'
} as const;
export type AssetKey=keyof typeof assets;
