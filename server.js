const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware для парсинга JSON
app.use(express.json());

// Хранилище заметок в памяти
let notes = [];
let nextId = 1;

// Вспомогательная функция для поиска заметки по id
const findNoteById = (id) => {
  return notes.find(note => note.id === parseInt(id));
};

// Вспомогательная функция для валидации полей
const validateNote = (title, content) => {
  const errors = [];
  if (!title || title.trim() === '') {
    errors.push('Поле title обязательно для заполнения');
  }
  if (!content || content.trim() === '') {
    errors.push('Поле content обязательно для заполнения');
  }
  return errors;
};

// POST /notes - Создание заметки
app.post('/notes', (req, res) => {
  const { title, content } = req.body;
  
  // Валидация полей
  const validationErrors = validateNote(title, content);
  if (validationErrors.length > 0) {
    return res.status(400).json({
      error: 'Ошибка валидации',
      messages: validationErrors
    });
  }

  // Создание новой заметки
  const newNote = {
    id: nextId++,
    title: title.trim(),
    content: content.trim()
  };

  notes.push(newNote);
  
  res.status(201).json({
    message: 'Заметка успешно создана',
    note: newNote
  });
});

// GET /notes - Получение списка всех заметок
app.get('/notes', (req, res) => {
  res.status(200).json({
    count: notes.length,
    notes: notes
  });
});

// GET /notes/:id - Получение заметки по id
app.get('/notes/:id', (req, res) => {
  const noteId = req.params.id;
  const note = findNoteById(noteId);

  if (!note) {
    return res.status(404).json({
      error: 'Заметка не найдена',
      message: `Заметка с id ${noteId} не существует`
    });
  }

  res.status(200).json(note);
});

// DELETE /notes/:id - Удаление заметки
app.delete('/notes/:id', (req, res) => {
  const noteId = req.params.id;
  const noteIndex = notes.findIndex(note => note.id === parseInt(noteId));

  if (noteIndex === -1) {
    return res.status(404).json({
      error: 'Заметка не найдена',
      message: `Заметка с id ${noteId} не существует`
    });
  }

  const deletedNote = notes.splice(noteIndex, 1)[0];
  
  res.status(200).json({
    message: 'Заметка успешно удалена',
    note: deletedNote
  });
});

// Обработка несуществующих маршрутов
app.use((req, res) => {
  res.status(404).json({
    error: 'Маршрут не найден',
    message: `Маршрут ${req.method} ${req.path} не существует`
  });
});

// Запуск сервера
app.listen(PORT, () => {
  console.log(`Сервер запущен на порту ${PORT}`);
  console.log(`Доступен по адресу: http://localhost:${PORT}`);
});

