"use strict";

const BIT_COUNT = 6;
const CHROMOSOME_COUNT = 2 ** BIT_COUNT;
const POPULATION_SIZE = 4;
const CROSSINGS = 2;
const ITERATIONS = 50;
const LOWER_BOUND = -10;

function objective(x) {
    return 48 - 38 * x - 71 * x ** 2 + 5 * x ** 3;
}

function describe(code) {
    const x = code + LOWER_BOUND;
    return {
        code,
        bits: code.toString(2).padStart(BIT_COUNT, "0"),
        x,
        value: objective(x)
    };
}

// Начальное число делает эксперимент воспроизводимым.
function makeRandom(seed) {
    let state = seed >>> 0;
    return function randomInt(limit) {
        state = (Math.imul(1664525, state) + 1013904223) >>> 0;
        return Math.floor(state / 4294967296 * limit);
    };
}

function evolve(seed, maximize) {
    const randomInt = makeRandom(seed);
    const order = maximize ? -1 : 1;
    const rank = (a, b) => order * (a.value - b.value);
    const initial = Array.from({ length: POPULATION_SIZE },
        () => describe(randomInt(CHROMOSOME_COUNT)));
    let population = initial.slice().sort(rank);
    const history = [population[0].value];
    const steps = [];

    for (let iteration = 1; iteration <= ITERATIONS; iteration++) {
        const parents = population;
        const pairs = [];
        const children = [];
        for (let pair = 0; pair < CROSSINGS; pair++) {
            const first = randomInt(POPULATION_SIZE);
            let second = randomInt(POPULATION_SIZE - 1);
            if (second >= first) second++;
            const cut = randomInt(BIT_COUNT - 1) + 1;
            const mask = (1 << (BIT_COUNT - cut)) - 1;
            const a = parents[first].code;
            const b = parents[second].code;
            const childA = describe((a & ~mask) | (b & mask));
            const childB = describe((b & ~mask) | (a & mask));
            children.push(childA, childB);
            pairs.push({ first, second, cut, childA, childB });
        }

        const childIndex = randomInt(children.length);
        const bit = randomInt(BIT_COUNT);
        const before = children[childIndex];
        const after = describe(before.code ^ (1 << (BIT_COUNT - 1 - bit)));
        children[childIndex] = after;

        population = [...parents, ...children].sort(rank).slice(0, POPULATION_SIZE);
        history.push(population[0].value);
        if (iteration <= 2) {
            steps.push({ iteration, parents, pairs, children, population,
                mutation: { childIndex, bit, before, after } });
        }
    }

    return { initial, steps, history, population, best: population[0] };
}

// Точный перебор используется при проверке, отдельно от эволюции.
function reference(maximize) {
    const points = Array.from({ length: CHROMOSOME_COUNT }, (_, code) => describe(code));
    const order = maximize ? -1 : 1;
    return points.sort((a, b) => order * (a.value - b.value))[0];
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { objective, evolve, reference, ITERATIONS };
}
