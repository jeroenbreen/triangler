<script setup lang="ts">
import { onMounted, ref } from "vue";
import { getImage, getImageSize } from "@/tools/image";
import {
    addImage,
    getResizedSize,
    getImageData,
    getInitialPoints,
    getInitialTriangles,
    drawTriangles,
} from "@/tools/canvas";
import { Edit, Size } from "@/types";
import { useMainStore } from "@/stores/main";
import { splitWorstTriangle, updateTriangles } from "@/tools/triangles";
import { Triangle } from "@/types/";

const store = useMainStore();

const original = ref<HTMLCanvasElement | null>(null);
const render = ref<HTMLCanvasElement | null>(null);
const triangle = ref<HTMLCanvasElement | null>(null);

const setCanvasses = (size: Size) => {
    if (render.value) {
        render.value.width = size.width;
        render.value.height = size.height;
        store.canvas.render.context = render.value.getContext("2d");
        store.canvas.render.size = size;
    }
    if (triangle.value) {
        triangle.value.width = size.width;
        triangle.value.height = size.height;
        store.canvas.triangle.context = triangle.value.getContext("2d");
        store.canvas.triangle.size = size;
    }
};

const init = async (originalContext: CanvasRenderingContext2D) => {
    store.canvas.original.context = originalContext;
    const src = "trump.avif";
    const image = getImage(src);
    const originalSize = (await getImageSize(image)) as Size;
    const size = getResizedSize(originalSize);
    store.canvas.original.size = size;
    setCanvasses(size);
    addImage(originalContext, image, size);
    store.imageData = getImageData(store.canvas.original);
    store.points = getInitialPoints(size);
    store.triangles = getInitialTriangles(store.points);
};

let intervalId: number | null = null;

const tick = () => {
    createTick();
};

const createTick = () => {
    const filtered = store.triangles.filter((t) => t.active);
    updateTriangles(store.canvas.triangle, filtered, store.imageData);

    const edit: Edit = splitWorstTriangle(filtered);
    store.points.push(edit.newPoint);
    store.triangles.push(...edit.newTriangles);
    store.history.push(edit);
    store.currentEdit = store.history.length - 1;
    drawTriangles(store.canvas.render, filtered);
};

const start = () => {
    intervalId = setInterval(tick, 50);
};

const stop = () => {
    if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
    }
};

const revertTo = (index: number) => {
    const newTriangles: Triangle[] = [];
    for (let i = index; i < store.history.length; i++) {
        const edit = store.history[i];
        newTriangles.push(...edit.newTriangles);
    }
    const activeTriangles = store.triangles.filter(
        (t) => !newTriangles.includes(t)
    );
    drawTriangles(store.canvas.render, activeTriangles);
    store.currentEdit = index;
};

onMounted(() => {
    if (original.value) {
        const ctx = original.value.getContext("2d");
        if (ctx) {
            init(ctx);
        }
    }
});
</script>

<template>
    <button @click="tick">Tick</button>

    <button @click="start">Start</button>
    <button @click="stop">stop</button>

    <hr />
    <button
        v-for="(edit, index) in store.history"
        :key="index"
        @click="revertTo(index)"
    >
        .
    </button>
    <hr />

    <canvas ref="original" />
    <canvas ref="render" />
    <canvas ref="triangle" />
</template>

<style lang="scss">
canvas {
    background: #ddd;
    display: block;
    margin: 20px;
}
</style>
