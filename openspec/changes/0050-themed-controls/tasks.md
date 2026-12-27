# Tasks

## 1. Поля и состояния

- [x] 1.1 Добавить проверки Vitest под `src` для SSR и клавиатуры трёх полей. У Search проверить доступное имя и placeholder из caption. У Dropdown и Checkbox проверить подпись, подсказку и ошибку. Проверить IME и оба режима Search, очистку и возврат фокуса.
- [x] 1.2 Подключить локальные роли Search, Dropdown и Checkbox. Проверить в jsdom стрелки, Enter, Escape, Tab, пробел, удержание `indeterminate`, disabled и переключение темы без изменения значений. _после 1.1_

## 2. Меню и изоляция

- [x] 2.1 Добавить соседние области в примеры. Проверить Playwright панель Dropdown у обоих краёв, перенос длинного слова, открытие вверх и вниз и отсутствие роста ширины на 320 px. _после 1.2_
- [x] 2.2 Сравнить исходные снимки и вычисленные стили двух тем на обеих Bulma. Проверить границы, отметку, фокус, forced-colors, увеличенный шрифт и отключение темы. _после 2.1_
- [x] 2.3 Описать состояния и роли полей на английском. Сверить документацию токенов, примеры и журнал. В `changelog.json` для 2.1.0 добавить `{"component":"Search, Dropdown and Checkbox","type":"add","description":"Apply scoped theme roles to filter controls and dropdown menus."}` и сверить `node scripts/generate-changelog-md.mjs`. _после 2.2_

## 3. Проверка изменения

- [x] 3.1 Выполнить `npm run build`, `npm run format:check`, `openspec validate 0050-themed-controls --strict`, `npx tsc -p tsconfig.react19.json` и `npx tsc --noEmit -p tsconfig.test.json`. Сверить SSR, гидратацию и поведение на React 18 и 19. Проверить прохождение Vitest в составе сборки, выполнить Playwright для тематических сценариев и сравнение снимков без темы на свежем архиве 2.1.0. Записать результаты и пропуски в отчёт этапа. _после 2.3_
