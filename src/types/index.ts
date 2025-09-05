export * from "./canvas";
import { Point, Triangle } from "./canvas";

export type TriangleId = number;

export interface Edit {
    oldTriangles: Triangle[];
    newTriangles: Triangle[];
    newPoint: Point;
}

export type History = Edit[];
