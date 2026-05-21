# Мама рядом

## Запуск проекта локально:

### Подготовка

- Скачать файлы проекта
- Скачать node.js с [официального сайта](https://nodejs.org/en) (LTS) (после установки перезагрузить ПК)

### Установка

Открыть папку проекта в редакторе кода (VS code, Rider или др.), либо открыть консоль в корневой папке проекта.

В терминале windows или терминале редактора кода прописать:

``` Bash
npm install
```

Зайти на сайт [Firebase console](https://console.firebase.google.com/), войти в аккаунт и создать новый проект, дать ему название (gemini и google analytics не обязательно добавлять). Далее:

```
Add app -> Web
```

Не ставить галочку firebase hosting. После этого появится поле с ключами для подключения к проекту. В корне проекта создать файл с именем `.env.local` и вставить туда следующее:

```
NEXT_PUBLIC_FIREBASE_API_KEY=...  
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...  
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...  
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...  
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...  
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

Вместо `...` вставить значения, выданные firebase (`API_KEY=AIzaSy...`)

Далее в левом меню выбрать `Security - Authentication - Email\Password`. Активировать. Email link активировать не надо.

Сразу после этого: `Databases & Storage - Firestore - Create database - Standart edition - location eu (любой eu server, например: eur3) - Start in test mode`.

### Запуск

В консоли проекта:

``` Bash
npm run dev
```

Теперь проект запущен. Посмотреть его можно по адресу [localhost:3000](http://localhost:3000/).

Создание аутентификации и базы данных было необходимо для правильной работы проекта. Без этого страницы заполнения информации и главная страница не открывались бы, так как они проверяют текущего пользователя перед тем, как отобразить страницу. В противном случае будет вечная загрузка.