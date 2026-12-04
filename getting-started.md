# Начало работы

## Что нужно

- аккаунт GitHub;
- репозиторий с именем, совпадающим с логином (`projectACI/projectACI`) — именно он превращается в профиль;
- репозиторий документации `projectACI/projectACI-docs`;
- необязательно: GitBook CLI, если хочешь собрать книгу локально.

## Первый запуск

1. Склонируй репозиторий профиля:

   ```bash
   git clone https://github.com/projectACI/projectACI.git
   cd projectACI
   ```

2. Открой `README.md` и замени `projectACI` на свой логин. Также замени контакты (`mailto:`, Telegram) и названия проектов в таблице.

3. Закоммить и запушить:

   ```bash
   git add .
   git commit -m "Настроил профиль"
   git push
   ```

4. Обнови страницу профиля — GitHub подхватит README автоматически.

## Локальная сборка GitBook (необязательно)

Старый CLI:

```bash
npm install -g gitbook-cli
gitbook install
gitbook serve
```

Современный вариант — подключить репозиторий к gitbook.com через `.gitbook.yaml`; сборка и хостинг выполняются на стороне сервиса.

## Куда идти дальше

- [Как поменять баннер](guides/customize-banner.md)
- [Как добавить бейдж](guides/badges.md)
- [Как обновить статистику](guides/stats.md)
