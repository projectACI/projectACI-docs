# Эта документация

Книга лежит в репозитории `projectACI/projectACI-docs` и собрана по классической структуре GitBook. Опубликованная версия: <https://projectaci.github.io/projectACI-docs/> (GitHub Pages из папки `/docs`).

## Файлы

| Файл | Назначение |
| :--- | :--- |
| `README.md` | титульная страница |
| `SUMMARY.md` | оглавление; по нему GitBook строит навигацию |
| `book.json` | конфигурация классического GitBook CLI |
| `.gitbook.yaml` | конфигурация для gitbook.com |
| `getting-started.md` | первый запуск |
| `about-me.md` | об авторе |
| `projects/` | описания репозиториев |
| `guides/` | пошаговые инструкции |
| `community.md` | где общаться |
| `faq.md` | ответы на частые вопросы |

## Как добавить страницу

1. Создай файл, например `guides/my-new-guide.md`.
2. Добавь строку в `SUMMARY.md` в нужный раздел.
3. Закоммить изменения — книга обновится сама.

## Как подключить к gitbook.com

1. Зайди на gitbook.com и выбери «Import from GitHub».
2. Укажи репозиторий `projectACI/projectACI-docs`.
3. Убедись, что `.gitbook.yaml` указывает на `README.md` и `SUMMARY.md`.
4. Получи публичный адрес вида `https://projectACI.gitbook.io/...` и вставь его в README профиля вместо ссылки на репозиторий.
