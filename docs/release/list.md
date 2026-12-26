# BBR.Components — релизы

Новый релиз — первой строкой. Дата — день, когда ветка релиза слита с `master` при подтверждённых проверках. В `changelog.json` поле `date` этой версии появится при открытии следующего релиза. Тег и публикация в npm проверяются отдельно.

План ведётся у релиза, начатого через скилл `release-start`, по шаблону [_TEMPLATE.md](_TEMPLATE.md): у такого релиза ссылка ведёт на план, число в скобках учитывает только включённые идеи. Для исторических выпусков и переходного 2.0.0 приведено количество записей журнала. У каждого нового релиза план обязателен.

До перехода на планы здесь перечислены выпуски с отдельными записями в журнале. В частности, версии 1.14.1–1.14.3, 1.14.5, 1.14.8 и 1.14.9 опубликованы без отдельных записей. Все опубликованные версии доступны [в npm](https://www.npmjs.com/package/@bodynarf/react.components?activeTab=versions).

- [**2.0.0**](2.0.0/_PLAN.md) — новые компоненты, формы, оверлеи, совместимость с React 18 и 19, оптимизация больших списков, [миграция](../../MIGRATION.md) (318 изменений, 53 несовместимых) — [визуальный аудит 82 компонентов](2.0.0/visual-audit.md) завершён, _локальные проверки пройдены, ожидается CI правок после четырнадцатого ревью, ветка `v1.17`, тег `v2.0.0` запланирован_
- [**1.16.2**](../../changelog.md#v1162-2026-10-10) — фикс каскадного порядка стилей FloatButton (1 изменение) — _выпущен 10.10.2026_
- [**1.16.1**](../../changelog.md#v1161-2026-10-09) — фикс stacking context у BorderBeam (1 изменение) — _выпущен 09.10.2026_
- [**1.16.0**](../../changelog.md#v1160-2026-10-08) — Dropzone, DndList, TableOfContents, ButtonGroup, FloatButton, BorderBeam, CircularMeter, AvatarGroup, DropdownMenu, RadioCardGroup, ToggleButton и ToggleButtonGroup, Center, ActionBar; лицензия MIT (29 изменений, 4 несовместимых) — _выпущен 08.10.2026_
- [**1.15.1**](../../changelog.md#v1151-2026-04-30) — MenuButton, `asPopover` у DateRangePicker, `tagConfig` у TagGroup, `debounceTime` в поиске ComplexTable, правки стилей (22 изменения, 2 несовместимых) — _выпущен 30.04.2026_
- [**1.15.0**](../../changelog.md#v1150-2026-04-22) — 28 компонентов, от Chip и DateInput до Card и SidePanel, 13 хуков и `animations.scss` (46 изменений, 1 несовместимое) — _выпущен 22.04.2026_
- [**1.14.7**](../../changelog.md#v1147-2026-04-16) — ComplexTable, `nextButtonsConfig` у Paginator, `isLoading` у SplitButton (6 изменений) — _выпущен 16.04.2026_
- [**1.14.6**](../../changelog.md#v1146-2026-03-31) — SplitButton (1 изменение) — _выпущен 31.03.2026_
- [**1.14.4**](../../changelog.md#v1144-2026-03-24) — `ref` у Table, управляемый режим и `indeterminate` у Checkbox (2 изменения) — _выпущен 24.03.2026_
- [**1.14.0**](../../changelog.md#v1140-2026-02-12) — ModalWrapper, Switch, Slider, RadioGroup, Stepper, Timeline, TimePicker (9 изменений) — _выпущен 12.02.2026_
- [**1.2.0**](../../changelog.md#v120-2025-09-01) — проп `style` вместо `type` у Button, обязательные `value` и `currentPage`, `onValueChange` с nullable (14 изменений, 5 несовместимых) — _выпущен 01.09.2025_
