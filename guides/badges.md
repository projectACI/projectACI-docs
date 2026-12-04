# Как добавить бейдж

Все бейджи в README — это картинки по URL. Ничего ставить и собирать не нужно.

## shields.io

Универсальный шаблон:

```markdown
![Подпись](https://img.shields.io/badge/Подпись-цвет?style=for-the-badge&logo=github&logoColor=white)
```

Пример счётчика звёзд:

```markdown
[![Stars](https://img.shields.io/github/stars/projectACI/projectACI?style=for-the-badge&logo=github)](https://github.com/projectACI/projectACI/stargazers)
```

## Skillicons

Строка иконок технологий:

```markdown
<img src="https://skillicons.dev/icons?i=python,typescript,go,docker&theme=dark" alt="Стек">
```

Список доступных ключей — на сайте skillicons.dev. Параметр `perline` задаёт число иконок в строке.

## Правила хорошего бейджа

* не больше 8–10 бейджей в первой строке — иначе страница превращается в витрину;
* одинаковый стиль (`for-the-badge` или `flat-square`) во всех бейджах;
* каждая цифра должна обновляться сама — в этом смысл динамических бейджей.

## Проверка

Открой README в предпросмотре и убедись, что ссылка ведёт туда, куда обещает подпись.
