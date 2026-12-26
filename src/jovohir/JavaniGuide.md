# Jovohir · Lala Store

Компоненты находятся в `src/jovohir`. Для проверки не нужно менять общие маршруты.

## Отдельный просмотр

Из корня репозитория установите зависимости командой `npm ci`. В первом терминале запустите тестовый API на отдельной копии данных. В PowerShell это можно сделать так

```powershell
$db = Join-Path $env:TEMP "JavaniDb-$([guid]::NewGuid()).json"
Copy-Item src/jovohir/JavaniDb.example.json $db
npx --yes json-server@0.17.4 --watch $db --host 127.0.0.1 --port 3001
```

Во втором терминале запустите `npm run dev`. К адресу Vite добавьте один из путей

- `/src/jovohir/JavaniPreview.html#/catalog` — каталог и поиск.
- `/src/jovohir/JavaniPreview.html#/search?q=боди` — результаты.
- `/src/jovohir/JavaniPreview.html#/landing` — выбор возраста.
- `/src/jovohir/JavaniPreview.html#/admin/categories` — категории и подкатегории.

Тестовая страница использует локальный JSON Server. В ней нет авторизации. Не подключайте её к рабочим данным.

## Подключение в команде

- `JavaniProductCard` принимает `product`, `onOpen`, `onAdd`, `quantity`, `favorite`, `onFavorite`. Обработчики получают товар. В `heart` можно передать готовую кнопку избранного. Без обработчиков кнопки в примере отключены.
- `JavaniCatalog` принимает `products`, `categories` и функцию `card(product)` с параметрами карточки. Используется для каталога и результатов поиска. `JavaniSearchBar` принимает `products` и необязательную функцию `onClose`.
- `JavaniAgeSection` — блок для лендинга. Ссылки ведут на `/catalog?age=...`.
- `JavaniAdmin` принимает `products`, упорядоченные `categories` и асинхронную функцию `save(method, id, data)`. Для ошибок проверки она возвращает строку. В общем приложении раздел нужно разместить внутри защищённого маршрута команды.
- `JavaniRoutes` показывает, как собрать компоненты внутри существующего Router. Параметр `apiBase` задаёт адрес API, по умолчанию `/api`. Используйте `showSearch={false}`, если строка поиска уже подключена отдельно. Схема данных приведена в `JavaniDb.example.json`. Для реальных фото передавайте `image` вместо номера демонстрационного кадра `photo`.

Проверить логику можно командой `node --test src/jovohir/JavaniModel.test.js`.
