export interface Size {
    width: number;
    height: number;
}

export type ImageData = number[];

export interface Point {
    x: number;
    y: number;
}

export type Color = [number, number, number];

export type PixelIndex = number;

export interface Triangle {
    A: Point;
    B: Point;
    C: Point;
    deviation: number;
    color: Color;
    pixels: PixelIndex[];
    fresh: boolean;
    active: boolean;
}

export interface CanvasData {
    context: CanvasRenderingContext2D | null;
    size: Size;
}
