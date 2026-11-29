// The cap bounds the WebRTC mesh. A smaller cap is recommended for public pilots.
export const DEFAULT_CAPACITY=2;
export const MAX_CAPACITY=10;
export function roomCapacity(value){
 const n=Number(value);
 return Number.isInteger(n)&&n>=1&&n<=MAX_CAPACITY?n:DEFAULT_CAPACITY;
}
