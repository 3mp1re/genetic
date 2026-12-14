"use strict";

const form = document.querySelector("#controls");
const seedInput = document.querySelector("#seed");
const results = document.querySelector("#results");
const number = new Intl.NumberFormat("ru-RU");

function populationTable(population) {
    const rows = population.map((person, index) => `<tr>
        <td>${index + 1}</td><td><code>${person.bits}</code></td>
        <td>${person.code}</td><td>${person.x}</td><td>${number.format(person.value)}</td>
    </tr>`).join("");
    return `<div class="table-wrap"><table>
        <thead><tr><th>№</th><th>Хромосома</th><th>Код</th><th>x</th><th>f(x)</th></tr></thead>
        <tbody>${rows}</tbody>
    </table></div>`;
}

function iterationDetails(step) {
    const pairs = step.pairs.map(({ first, second, cut, childA, childB }, index) => {
        const a = step.parents[first];
        const b = step.parents[second];
        return `<tr><td>${index + 1}</td><td><code>${a.bits}, ${b.bits}</code></td>
            <td>${cut}</td><td><code>${childA.bits}, ${childB.bits}</code></td></tr>`;
    }).join("");
    const { childIndex, bit, before, after } = step.mutation;
    return `<details><summary>Итерация ${step.iteration}</summary>
        <div class="table-wrap"><table>
            <thead><tr><th>Пара</th><th>Родители</th><th>Разрез</th><th>Потомки</th></tr></thead>
            <tbody>${pairs}</tbody>
        </table></div>
        <p>Мутация потомка №${childIndex + 1}, бит №${bit + 1} слева.
            <code>${before.bits}</code> → <code>${after.bits}</code>.</p>
        <p>Потомки после мутации</p>${populationTable(step.children)}
        <p>Популяция после отбора</p>${populationTable(step.population)}
    </details>`;
}

function resultCard(seed, maximize) {
    const result = evolve(seed, maximize);
    const exact = reference(maximize);
    const matched = result.best.value === exact.value;
    const generation = result.history.indexOf(result.best.value);
    return `<article>
        <h2>${maximize ? "Максимум" : "Минимум"}</h2>
        <p class="result">f(${result.best.x}) = ${number.format(result.best.value)}</p>
        <p class="reference">Точный результат на целой сетке: f(${exact.x}) = ${number.format(exact.value)}.</p>
        <p class="status ${matched ? "match" : "miss"}">${matched ? "Результаты совпали." : "Найден приближённый результат."}
            Лучшее значение появилось на поколении ${generation}.</p>
        <details><summary>Начальная популяция</summary>${populationTable(result.initial)}</details>
        ${result.steps.map(iterationDetails).join("")}
        <details open><summary>Популяция после ${ITERATIONS} итераций</summary>
            ${populationTable(result.population)}
        </details>
    </article>`;
}

function render() {
    const seed = seedInput.valueAsNumber;
    results.innerHTML = resultCard(seed, true) + resultCard(seed, false);
}

form.addEventListener("submit", event => {
    event.preventDefault();
    render();
});
render();
