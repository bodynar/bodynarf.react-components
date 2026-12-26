# EdOps UI → BBR 2.0.0 · карта переноса

[План интеграции](README.md) · [Анализ исходников](analysis.md) · [Карта ролей](roles.json)

Сопоставлены 150 экспортов основного входа и 22 экспорта админки. Ссылки открывают определение функции в приватном репозитории на коммите `4ede8d0`. Использованы [реестр](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/lib/registry.json), [типы](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/lib/index.d.ts) и [отдельный реестр админки](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/lib/admin.json). Для основного входа указано число свойств из реестра. Реестр показывает только часть нативных HTML-атрибутов и может упрощать объединения типов. При проектировании адаптера приоритет у типов и исходника.

В колонке BBR указан кандидат для базового сценария. Это не гарантия совпадения свойств. Колонка с решением содержит оговорки и проверки. Знак «—» означает отсутствие рекомендации по готовому экспорту BBR. Поиск по имени BBR показывает несколько способов его применения. План охватывает только пилотную часть карты.

## Админка · 22 экспорта

| EdOps · исходник | Когда | Основа BBR | Граница ответственности |
|---|---|---|---|
| [AdminShell](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/admin.tsx#L317) | Позже | Menu, Burger, Flexbox | Хранение свёрнутого состояния и текущий маршрут принадлежат приложению. |
| [AdminSidebar](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/admin.tsx#L54) | Позже | Menu, Burger | Иерархия разделов и разрешения задаются потребителем. |
| [AdminTopbar](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/admin.tsx#L222) | Позже | Breadcrumbs, Search, Button | Не перехватывать Ctrl+K внутри ввода, IME и диалогов. |
| [AdminPageHeader](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/admin.tsx#L393) | Пилот | Group, Button | Один заголовок h1, первичное действие зависит от прав. |
| [AdminWorkspace](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/admin.tsx#L427) | Пилот | Stack | Ширина области, отступы и расположение детей задаются стилями примера. |
| [AdminSummary](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/admin.tsx#L437) | Пилот | Group, Stat | Считать до пагинации. Эталон на 16 записях и отдельно на отфильтрованных строках. |
| [AdminListToolbar](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/admin.tsx#L450) | Пилот | Search, Dropdown, Button | Один управляемый поиск и два фильтра, команды сброса и одно объявление результата. |
| [AdminDataList](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/admin.tsx#L486) | Пилот | ComplexTable, Table, Paginator | Обёртка DataGrid с выключенным поиском. В BBR использовать свою строку и внешний поиск. |
| [AdminBulkActions](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/admin.tsx#L504) | Пилот | ComplexTable, Button | Начать с selectionBarConfig. Подтверждение выполняет приложение. |
| [AdminFormNavigation](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/admin.tsx#L522) | Редактор | TableOfContents | Проверить переход к скрытому разделу и восстановление фокуса. |
| [AdminFormSection](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/admin.tsx#L611) | Редактор | Accordion, Stack | Раскрыть раздел с ошибкой и связать его с оглавлением. |
| [AdminContextPanel](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/admin.tsx#L621) | Редактор | Card, DataList | Превью строить из черновика формы, скрывать при недостатке места. |
| [AdminSaveBar](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/admin.tsx#L652) | Редактор | Button, ActionBar | Единый submit и сохранение черновика при отказе. Не дублировать горячие клавиши. |
| [AdminRecordDrawer](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/admin.tsx#L687) | После пилота | SidePanel | Быстрый просмотр без смены маршрута. Возврат фокуса и Escape в верхнем слое. |
| [AdminRelatedRecords](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/admin.tsx#L709) | После пилота | List, Card | ID связанных записей и загрузка у приложения. |
| [AdminListPage](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/admin.tsx#L774) | Пилот | Stack, Group, Stat, ComplexTable | Слоты заголовка, сводки и фильтров. Передавать строковые данные только в список. |
| [AdminEditorPage](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/admin.tsx#L789) | Редактор | Stack, TableOfContents, Button | Страница формы с одним владельцем submit и валидации. |
| [AdminDetailPage](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/admin.tsx#L832) | Пилот | DataList, Tag, Button | Только чтение и возврат в список по стабильному ID. |
| [AdminDirectoryPage](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/admin.tsx#L851) | После пилота | Search, List, SidePanel | Второй пример для проверки общей модели списка. |
| [AdminDashboardPage](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/admin.tsx#L868) | Позже | Stat, Group | Графики остаются отдельным модулем. |
| [AdminSettingsPage](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/admin.tsx#L881) | Позже | Card, Switch, Button | Настройки сохраняет приложение. |
| [AdminPlannerPage](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/admin.tsx#L902) | Вне ядра | Calendar | Календарь покрывает выбор даты. Планировщик требует отдельной модели событий. |

## Переиспользовать компонент BBR · 62

| EdOps · исходник | Свойств | Основа BBR | Решение и ограничения |
|---|---:|---|---|
| [Accordion](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L1125) | 5 | Accordion | Сверить одновременное раскрытие нескольких разделов. |
| [ActionMenu](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L1824) | 2 | DropdownMenu, MenuButton | Выбрать по типу триггера и действий. |
| [Alert](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L1183) | 3 | Alert | Различать постоянное сообщение и срочное объявление. |
| [Autocomplete](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/controlsPlus.tsx#L124) | 12 | AutoComplete | Подсказки по вводу. Сохранить обработку IME и отмену запросов. |
| [Avatar](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L830) | 3 | Avatar | Проверить альтернативное имя и замену недоступной картинки. |
| [AvatarGroup](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L867) | 2 | AvatarGroup | Определить порядок участников и доступную подпись остатка. |
| [Badge](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L778) | 4 | Tag | Текстовый статус в таблице с декоративной точкой. BBR Badge зарезервировать для индикатора поверх элемента. |
| [Breadcrumbs](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L971) | 1 | Breadcrumbs | Роутер и подпись текущей страницы задаёт приложение. |
| [Button](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L121) | 14 | Button | accent → Primary, primary → Dark в теме. Сохранить isLoading. Внешнюю validationGroup задаёт форма. |
| [ButtonGroup](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/artemExtra.tsx#L363) | 4 | ButtonGroup | Согласовать зазоры, скругления и перенос кнопок. |
| [Card](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L907) | 4 | Card | Выделить роли поверхности, границы и тени. |
| [Carousel](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/navigationExtra.tsx#L648) | 7 | Carousel | Сверить управление с клавиатуры и ограничение движения. |
| [Center](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/navigationExtra.tsx#L161) | 3 | Center | Использовать существующую раскладку BBR. |
| [Checkbox](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L604) | 19 | Checkbox | mixed → indeterminate. Цикл onStateChange с null не равен двоичному onValueChange. |
| [Chip](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L796) | 4 | Chip | Для активного фильтра различать выбор и удаление. |
| [CircularMeter](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/artemExtra.tsx#L641) | 13 | CircularMeter | Одиночное значение. Дополнительные указатели, деления и маркеры не входят в базовый перенос. |
| [ColorPicker](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/artemExtra.tsx#L173) | 10 | Color | Сопоставить тип значения. Альфа-канал и явное подтверждение проверить отдельно. |
| [Combobox](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/advanced.tsx#L522) | 15 | Dropdown, AutoComplete | Выбор существующего варианта и свободный текст разделить. Подгрузку при прокрутке проверить отдельно. |
| [ConfirmDialog](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L1612) | 7 | ConfirmDialog | Проверить исходный фокус и отмену опасного действия. |
| [ContextMenu](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/navigationExtra.tsx#L401) | 7 | ContextMenu | Проверить клавиатурное открытие и возврат фокуса. |
| [DatePicker](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/advanced.tsx#L1170) | 19 | DateInput, Calendar | Для одной даты. Несколько дат, показ двух месяцев и время требуют проверки контракта. |
| [DateRangePicker](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/advanced.tsx#L1204) | 17 | DateRangePicker | Преобразовать значения на границе. Проверить формат дат, диапазон и начало недели. |
| [Drawer](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L1559) | 18 | SidePanel | Базовое боковое окно. Режимы push и shrink меняют раскладку страницы и требуют отдельного решения. |
| [EmptyState](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L1300) | 4 | EmptyState | Разделить пустой список и отсутствие совпадений. |
| [FileDropzone](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/advanced.tsx#L1492) | 12 | Dropzone, File | Приём файлов оставить BBR. Загрузка частями, повтор и лимиты принадлежат интеграции. |
| [FloatButton](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/navigationExtra.tsx#L127) | 7 | FloatButton | Проверить положение рядом с нижней панелью. |
| [Icon](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/navigationExtra.tsx#L76) | 3 | Icon | Оставить Bootstrap Icons. Потребность в Lucide и произвольном SVG проверить по IDEA-0028. |
| [IconButton](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L154) | 14 | Button | Вариант с иконкой и доступным именем. |
| [ImageViewer](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/artemExtra.tsx#L781) | 3 | ImageViewer | Проверить масштаб, закрытие и возврат фокуса. |
| [Input](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L224) | 20 | Text, MaskInput | Обычный ввод на Text, маска на MaskInput. Отдельно сверить сырое и форматированное значение. |
| [KeyValueList](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L938) | 1 | DataList | Свойства карточки через DataList.Item. |
| [KpiCard](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L885) | 4 | Stat | Показатель, подпись, динамика и иконка. |
| [Menu](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/navigationExtra.tsx#L193) | 6 | Menu | Адреса, права и текущий раздел задаёт приложение. |
| [Modal](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L1556) | 16 | ModalWrapper | EdOps использует dialog.showModal. Сохранить стек BBR. Перемещение и размеры проверить отдельно. |
| [MultiSelect](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/advanced.tsx#L526) | 15 | Multiselect | Сверить выбор совпадений, лимит меток и подгрузку. Не обещать все опции EdOps. |
| [NumberInput](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L460) | 11 | NumberInput | Проверить локаль, формат, точность, пустую строку и момент фиксации значения. |
| [OtpInput](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/advanced.tsx#L1630) | 8 | OtpInput | Проверить вставку кода, исправление и автозаполнение. |
| [PasswordInput](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L390) | 17 | Password | Сверить показ пароля и автозаполнение. |
| [Popover](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L1755) | 5 | Popover | Проверить закрытие поверх панели и наследование темы. |
| [Progress](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L1252) | 6 | Progress | Сверить шкалу и подпись неопределённого прогресса. |
| [RadioCardGroup](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/artemExtra.tsx#L595) | 7 | RadioCardGroup | Сверить единичный выбор и фокус при перемещении стрелками. |
| [RadioGroup](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L652) | 6 | RadioGroup | Проверить доступное имя группы и поведение без выбора. |
| [Rating](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/advanced.tsx#L1714) | 7 | Rating | Сверить шкалу, сброс значения и управление стрелками. |
| [SearchInput](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L413) | 4 | Search | Управляемый запрос через value и onValueChange. Проверить Escape, очистку и возврат фокуса. |
| [SegmentedControl](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L753) | 6 | SegmentedControl, ToggleButtonGroup | Один выбор или несколько через разные компоненты. Не смешивать типы значений. |
| [Skeleton](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L1285) | 2 | Skeleton | Задать размеры до получения данных, исключить сдвиг контента. |
| [Slider](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L540) | 9 | Slider | Сверить единицы, шаг и направление изменения. |
| [SortableList](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/patterns.tsx#L865) | 5 | DndList | Сортировка в одном списке. Перенос между каналами и вложенность отдельно. |
| [Spinner](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L83) | 5 | Spinner | Сохранить объявление загрузки без повтора у родителя. |
| [SplitButton](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/artemExtra.tsx#L411) | 9 | SplitButton | Проверить догрузку loadItems и сохранение последней команды через rememberChoice. |
| [Stack](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/artemExtra.tsx#L908) | 7 | Stack, Flexbox | Вертикальный ритм через Stack, веса и направление проверять отдельно. |
| [Steps](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L1075) | 5 | Stepper | Сверить интерактивность пройденных шагов. |
| [Switch](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L634) | 17 | Switch | Вынести подписи stateText в пример. Проверить имя и нативное событие. |
| [TableOfContents](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/navigationExtra.tsx#L288) | 3 | TableOfContents | Проверить переход к секции и выделение текущего раздела. |
| [Tabs](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L775) | 6 | ToggleButtonGroup | EdOps Choices использует group и aria-pressed, допускает массив значений. Для панелей см. TabPanel. |
| [Textarea](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L310) | 15 | Multiline | Проверить ограничение высоты и автоматическое изменение размера при обновлении value. |
| [Timeline](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L954) | 1 | Timeline | Названия событий и формат времени оставить приложению. |
| [TimePicker](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/artemExtra.tsx#L52) | 9 | TimePicker | Проверить формат, ошибки ввода и навигацию по времени. |
| [Toast](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L1206) | 5 | Toast | Проверить время показа, свайп и объявление. Стек и центр уведомлений отдельно. |
| [ToggleButton](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/navigationExtra.tsx#L99) | 5 | ToggleButton | Сверить нажатое состояние и доступное имя. |
| [Tooltip](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L1653) | 4 | Tooltip | Подсказка дополняет доступное имя управляющего элемента. |
| [TreeView](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/advanced.tsx#L1227) | 13 | TreeView | Сверить управляемое раскрытие и выбор. Для загрузки из loadChildren отдельно рассмотреть IDEA-0020. |

## Собрать из частей в приложении · 40

| EdOps · исходник | Свойств | Основа BBR | Решение и ограничения |
|---|---:|---|---|
| [AccountPicker](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/edopsExtra.tsx#L22) | 7 | AutoComplete | Источник, подписи и разрешения задаёт приложение. |
| [AddressInput](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/recordTools.tsx#L173) | 4 | Text, AutoComplete | Провайдер адресов остаётся в приложении. |
| [AiSuggestion](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/patterns.tsx#L993) | 5 | Card, Button | Принятие и отклонение готового предложения. Получение предложения и отправка обратной связи остаются у продукта. |
| [AppShell](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/adminExtra.tsx#L32) | 7 | Menu, Flexbox, Burger | Маршрутизация и права принадлежат приложению. |
| [AuditTrail](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/edopsExtra.tsx#L179) | 2 | Timeline | Модель события и доступ к истории задаёт продукт. |
| [BulkActionBar](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/patterns.tsx#L581) | 3 | ComplexTable, ActionBar | В реестре начать с selectionBarConfig. Свободное содержимое и плавающий вариант рассматривать отдельно. |
| [CardView](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/controlsPlus.tsx#L670) | 10 | Card, Group, Paginator | Разделить с таблицей фильтры и идентификаторы. |
| [CommentComposer](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/patterns.tsx#L715) | 3 | Multiline, Button | Отправка и сохранение черновика в приложении. |
| [ContactChannels](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/edopsExtra.tsx#L243) | 5 | List, Button | Каналы и правила связи задаёт приложение. |
| [ContactPicker](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/patterns.tsx#L644) | 4 | AutoComplete | Источник, подписи и разрешения задаёт приложение. |
| [CopyButton](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L174) | 2 | Button, Tooltip | Использовать useClipboard и сообщить результат. |
| [Divider](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L931) | 1 | — | Сначала проверить нативную разметку и стили темы. |
| [DropDownBox](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/controlsPlus.tsx#L249) | 9 | Popover, Button | Составная панель выбора. Проверить фокус внутри. |
| [Field](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L346) | 5 | Text, Multiline | Встроить label, hint и validationState в поле BBR. Внешний Field связывает только известные ему типы. |
| [FileItem](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L1856) | 3 | Group, Progress, Button | Статус файла, повтор и удаление. |
| [FilterPanel](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/patterns.tsx#L607) | 3 | Search, Dropdown, Chip | Для пилота повторить AdminListToolbar из админки. Общий конструктор фильтров выделить отдельно. |
| [FormSection](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/adminExtra.tsx#L165) | 7 | Stack, Accordion | При ошибке открыть раздел и сфокусировать поле. Заголовок и действия оставить форме. |
| [IconPicker](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/adminExtra.tsx#L347) | 5 | Icon, Popover, Search | Список разрешённых значков задаёт продукт. |
| [KpiStrip](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/adminExtra.tsx#L237) | 5 | Group, Stat | Сводка и фильтр active/onSelect разделены. Числа считать до разбиения на страницы. |
| [Link](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L208) | 7 | — | Нативный a и роутер приложения. В registry.json не перечислен href, тип исходника допускает его. |
| [LoadPanel](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/controlsPlus.tsx#L602) | 6 | Spinner, Skeleton | Проверить задержку появления и явную отмену. Состоянием запроса управляет потребитель. |
| [MultiView](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/controlsPlus.tsx#L1059) | 9 | SegmentedControl, Stack | Разделить состояние данных между представлениями. |
| [ObjectHeader](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/patterns.tsx#L749) | 4 | Group, Tag, Button | Название, статус, метаданные и действия. |
| [PageHeader](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/patterns.tsx#L516) | 4 | Group, Button | Заголовок страницы и доступные действия. |
| [Pagination](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L993) | 8 | Paginator, Dropdown | Смена размера страницы, диапазон записей и счётчик задаются снаружи. В BBR Paginator скрыт на единственной странице внутри ComplexTable. |
| [Path](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/recordTools.tsx#L254) | 4 | Stepper, Tag | Переходы по этапам контролирует CRM. |
| [ResponsiveBox](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/layouts.tsx#L781) | 8 | Flexbox, Group | Сетку и точки переноса задаёт раскладка. |
| [Result](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L1320) | 4 | Alert, EmptyState | Вид результата зависит от следующего действия. |
| [RoleCardGrid](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/edopsExtra.tsx#L127) | 5 | Card, Checkbox | Модель прав задаёт приложение. |
| [SaveBar](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/patterns.tsx#L537) | 5 | ActionBar, Button | Состояния dirty, saving, error, повтор и сброс контролирует редактор. |
| [SearchPreview](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/edopsExtra.tsx#L394) | 4 | Card, Text | Предпросмотр из полей формы. |
| [Select](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/core.tsx#L343) | 9 | Dropdown | EdOps использует нативный select. Для полного совпадения использовать select приложения. Для Dropdown преобразовать строку в SelectableItem. |
| [SettingCard](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/adminExtra.tsx#L303) | 6 | Card, Switch | Сохранение настройки контролирует приложение. |
| [SlugField](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/edopsExtra.tsx#L336) | 7 | Text | Правила адреса и уникальность задаёт продукт. |
| [SpeedDial](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/productivity.tsx#L319) | 5 | FloatButton, DropdownMenu | Проверить клавиатуру и возврат фокуса. |
| [TabPanel](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/controlsPlus.tsx#L890) | 7 | Tabs | Реализовать связь с панелями, жизненный цикл содержимого и disabled. Жесты и отложенное создание отдельно. |
| [TagInput](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/advanced.tsx#L530) | 8 | Text, Chip | Определить ввод, удаление и повтор метки. |
| [TaskList](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/patterns.tsx#L772) | 2 | List, Checkbox | Состояние выполнения хранит приложение. |
| [TileView](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/controlsPlus.tsx#L980) | 5 | Group, Card | Плитки с семантикой ссылок. |
| [ValidationSummary](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/patterns.tsx#L1219) | 4 | Alert, List | Сводка у формы, без глобального реестра имён. По ссылке раскрыть раздел с ошибкой. |

## Проверить отдельный контракт · 16

| EdOps · исходник | Свойств | Основа BBR | Решение и ограничения |
|---|---:|---|---|
| [ActionSheet](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/controlsPlus.tsx#L377) | 9 | SidePanel | Нижняя панель требует проверки мобильного сценария. |
| [CollectionList](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/productivity.tsx#L343) | 16 | List, Search, Checkbox | Группировка, поиск, загрузка, перенос и выбор составляют отдельный контракт. |
| [DataGrid](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/DataGrid.tsx#L403) | 58 | ComplexTable, Table | Для пилота список через itemComponent и управляемые props. Сложные функции на React 19 сравнить отдельным прототипом. |
| [Draggable](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/spatial.tsx#L8) | 11 | DndList | Перемещение произвольного объекта отличается от сортировки списка. |
| [DualListbox](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/recordTools.tsx#L34) | 6 | List, Button | Перенос между списками и объявления для диктора. |
| [FilterBuilder](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/analytics.tsx#L111) | 6 | — | Описать дерево условий и серверный контракт. |
| [NotificationCenter](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/agenda.tsx#L242) | 4 | NotificationContainer | История и прочтение выходят за пределы всплывающих сообщений. |
| [RangeSlider](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/controlsPlus.tsx#L10) | 10 | Slider | Два ползунка требуют двух доступных имён и ограничений. |
| [Resizable](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/layouts.tsx#L873) | 11 | — | Согласовать размеры, управление клавишами и сброс. |
| [ScrollView](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/layouts.tsx#L1050) | 7 | — | В EdOps есть onRefresh и onReachEnd. Нативной прокрутки хватает только для базового случая. |
| [Splitter](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/controlsPlus.tsx#L470) | 10 | — | Согласовать размеры, управление клавишами и сброс. |
| [Toolbar](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/productivity.tsx#L197) | 4 | Toolbar, DropdownMenu | В EdOps измеряет ширину и убирает команды в меню. В BBR есть раскладка и управление клавишами. Отдельно проверить переполнение. |
| [TreeList](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/analytics.tsx#L345) | 17 | TreeView, Table | Для табличной иерархии нужна отдельная модель фокуса. |
| [ValidationGroup](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/layouts.tsx#L458) | 11 | — | Сверить с валидацией полей и выбранным движком форм. |
| [Validator](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/layouts.tsx#L295) | 17 | — | Сверить с валидацией полей и выбранным движком форм. |
| [VariantManagement](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/recordTools.tsx#L472) | 3 | — | Определить версию схемы настроек и восстановление вида. |

## Оставить в продукте или профильном модуле · 32

| EdOps · исходник | Свойств | Основа BBR | Решение и ограничения |
|---|---:|---|---|
| [AvatarPositionPicker](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/edopsExtra.tsx#L446) | 5 | — | Отдельный сценарий работы с файлами и изображениями. |
| [BarChart](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/patterns.tsx#L395) | 5 | — | Подключать в модуле визуализации по запросу продукта. |
| [BarGauge](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/indicators.tsx#L138) | 8 | — | Подключать в модуле визуализации по запросу продукта. |
| [Bullet](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/indicators.tsx#L25) | 8 | — | Подключать в модуле визуализации по запросу продукта. |
| [Chat](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/workspace.tsx#L1594) | 8 | — | Нужна интеграция с сервисами приложения. |
| [Diagram](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/flow.tsx#L139) | 9 | — | Специализированная визуализация с отдельными зависимостями. |
| [DonutChart](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/patterns.tsx#L439) | 8 | — | Подключать в модуле визуализации по запросу продукта. |
| [FileManager](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/workspace.tsx#L1353) | 7 | — | Отдельный сценарий работы с файлами и изображениями. |
| [FinancialChart](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/dataViz.tsx#L471) | 6 | — | Подключать в модуле визуализации по запросу продукта. |
| [Funnel](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/indicators.tsx#L219) | 7 | — | Подключать в модуле визуализации по запросу продукта. |
| [Gantt](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/workspace.tsx#L1011) | 6 | — | Планирование, календарные правила и зависимости. |
| [GeoMap](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/spatial.tsx#L492) | 5 | — | Специализированная визуализация с отдельными зависимостями. |
| [Heatmap](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/dataViz.tsx#L632) | 8 | — | Подключать в модуле визуализации по запросу продукта. |
| [Kanban](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/patterns.tsx#L801) | 4 | — | Операции CRM и права принадлежат продукту. |
| [LinearGauge](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/indicators.tsx#L66) | 8 | — | Подключать в модуле визуализации по запросу продукта. |
| [LineChart](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/patterns.tsx#L44) | 10 | — | Подключать в модуле визуализации по запросу продукта. |
| [Money](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/patterns.tsx#L976) | 3 | — | Локаль, валюта и формат суммы задаются в приложении. |
| [PivotGrid](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/analytics.tsx#L1138) | 11 | — | Сводные таблицы требуют отдельного движка агрегации. |
| [PivotGridFieldChooser](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/analytics.tsx#L868) | 5 | — | Сводные таблицы требуют отдельного движка агрегации. |
| [PolarChart](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/spatial.tsx#L538) | 6 | — | Подключать в модуле визуализации по запросу продукта. |
| [RangeSelector](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/indicators.tsx#L297) | 7 | — | Специализированная визуализация с отдельными зависимостями. |
| [RecordMerge](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/recordTools.tsx#L362) | 6 | — | Операции CRM и права принадлежат продукту. |
| [RecurrenceEditor](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/agenda.tsx#L75) | 4 | — | Планирование, календарные правила и зависимости. |
| [RichText](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/patterns.tsx#L1065) | 1 | — | Отдельно выбрать модель документа и редактор. |
| [RichTextEditor](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/patterns.tsx#L1084) | 10 | — | Отдельно выбрать модель документа и редактор. |
| [Sankey](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/flow.tsx#L927) | 6 | — | Специализированная визуализация с отдельными зависимостями. |
| [ScatterChart](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/dataViz.tsx#L316) | 8 | — | Подключать в модуле визуализации по запросу продукта. |
| [Scheduler](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/workspace.tsx#L315) | 9 | — | Планирование, календарные правила и зависимости. |
| [Sparkline](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/dataViz.tsx#L175) | 10 | — | Подключать в модуле визуализации по запросу продукта. |
| [SpeechToText](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/spatial.tsx#L690) | 3 | — | Нужна интеграция с сервисами приложения. |
| [TreeMap](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/flow.tsx#L663) | 6 | — | Специализированная визуализация с отдельными зависимостями. |
| [VectorMap](https://github.com/VladimirIsland/edops-ui-v2/blob/4ede8d038faf6770a19d8e83d1bc2cd738f78478/src/spatial.tsx#L347) | 8 | — | Подключать в модуле визуализации по запросу продукта. |
