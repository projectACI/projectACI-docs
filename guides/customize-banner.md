# Как поменять баннер

Баннер — это обычный SVG-файл `profile/assets/banner.svg`, подключённый в README через `<img>`. Он не требует сборки и весит несколько килобайт.

## Быстрая замена текста

Открой файл и замени `projectACI` во всех вхождениях на свой логин. Текст находится в группе с `<text>` — править можно прямо там.

## Свои цвета

В блоке `<defs>` лежат градиенты `bg`, `accent` и `rule`:

```xml
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#080b18"/>
  <stop offset="1" stop-color="#090c17"/>
</linearGradient>
```

Поменяй `stop-color` — и вся палитра сменится за один шаг.

## Своя фотография в качестве фона

GitHub не загружает внешние картинки внутри SVG, поэтому фото нужно встроить в файл:

1. Положи изображение в `assets/background.jpg`.
2. Получи base64:

   ```bash
   base64 -w0 assets/background.jpg > assets/background.b64
   ```

3. Добавь в `<defs>`:

   ```xml
   <image id="photo" href="data:image/jpeg;base64,ЗДЕСЬ_BASE64"
          width="1280" height="360" preserveAspectRatio="xMidYMid slice"/>
   ```

4. Замени первый `<rect width="1280" height="360" fill="url(#bg)"/>` на `<use href="#photo"/>` и при необходимости добавь сверху полупрозрачный слой для читаемости текста.

## Проверка

Открой README на GitHub и обнови страницу. Если баннер не появился, проверь регистр имени файла: `banner.svg` и `assets/banner.svg` — разные пути.
