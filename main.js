const STORAGE_KEY = 'BOOKSHELF_APP_DATA';
let books = []; ///untuk simpan data
let editingBookId = null;

function isStorageExist() {
  if (typeof Storage === undefined) { ///pengecekan browser
    alert('Browser kamu tidak mendukung local storage');
    return false;
  }
  return true;
}


function saveData() {
  if (isStorageExist()) {
    const parsed = JSON.stringify(books);
    localStorage.setItem(STORAGE_KEY, parsed);
  }
}


function loadDataFromStorage() {
  const serializedData = localStorage.getItem(STORAGE_KEY);
  let data = JSON.parse(serializedData);

  if (data !== null) {
    books = data;
  }
  renderBooks();
}
function renderBooks(filteredBooks = null) {
    const incompleteBookList = document.getElementById('incompleteBookList');
    const completeBookList = document.getElementById('completeBookList');


    incompleteBookList.innerHTML = '';
    completeBookList.innerHTML = '';

    const booksToRender = filteredBooks || books;

    for (const bookItem of booksToRender) {
        const bookElement = createBookElement(bookItem); ///buat bukunya
        if (bookItem.isComplete) {
            completeBookList.append(bookElement); ///masukkan ke html
        } else {
            incompleteBookList.append(bookElement);
        }
    }
}


function generateId() { ///permintaan dicoding pakai date
  return +new Date();
}


function generateBookObject(id, title, author, year, isComplete) {
  return {
    id,
    title,
    author,
    year: Number(year), 
    isComplete
  };
}


function createBookElement(bookObject) {
  const container = document.createElement('div');
  container.setAttribute('data-bookid', bookObject.id);
  container.setAttribute('data-testid', 'bookItem');

  const title = document.createElement('h3');
  title.setAttribute('data-testid', 'bookItemTitle');
  title.innerText = bookObject.title;

  const author = document.createElement('p');
  author.setAttribute('data-testid', 'bookItemAuthor');
  author.innerText = `Penulis: ${bookObject.author}`;

  const year = document.createElement('p');
  year.setAttribute('data-testid', 'bookItemYear');
  year.innerText = `Tahun: ${bookObject.year}`;

  const buttonContainer = document.createElement('div');

  const toggleButton = document.createElement('button');
  toggleButton.setAttribute('data-testid', 'bookItemIsCompleteButton');
  toggleButton.innerText = bookObject.isComplete ? 'Belum selesai dibaca' : 'Selesai dibaca';
  toggleButton.addEventListener('click', () => toggleBookStatus(bookObject.id));

  const deleteButton = document.createElement('button');
  deleteButton.setAttribute('data-testid', 'bookItemDeleteButton');
  deleteButton.innerText = 'Hapus Buku';
  deleteButton.addEventListener('click', () => deleteBook(bookObject.id));

  const editButton = document.createElement('button');
  editButton.setAttribute('data-testid', 'bookItemEditButton');
  editButton.innerText = 'Edit Buku';
  editButton.addEventListener('click', () => loadBookToEdit(bookObject.id));

  buttonContainer.append(toggleButton, deleteButton, editButton);
  container.append(title, author, year, buttonContainer);

  return container;
}


function addBook() {
  const title = document.getElementById('bookFormTitle').value;
  const author = document.getElementById('bookFormAuthor').value;
  const year = document.getElementById('bookFormYear').value;
  const isComplete = document.getElementById('bookFormIsComplete').checked;

  const id = generateId();
  const newBook = generateBookObject(id, title, author, year, isComplete);
  books.push(newBook);

  saveData();
  renderBooks();
}


function deleteBook(bookId) {
  books = books.filter((book) => book.id !== bookId);
  saveData();
  renderBooks();
}


function toggleBookStatus(bookId) {
  const bookTarget = books.find((book) => book.id === bookId);
  if (bookTarget == null) return;

  bookTarget.isComplete = !bookTarget.isComplete;
  saveData();
  renderBooks();
}


function loadBookToEdit(bookId) {
  const bookTarget = books.find((book) => book.id === bookId);
  if (bookTarget == null) return;

  editingBookId = bookTarget.id;
  document.getElementById('bookFormTitle').value = bookTarget.title;
  document.getElementById('bookFormAuthor').value = bookTarget.author;
  document.getElementById('bookFormYear').value = bookTarget.year;
  document.getElementById('bookFormIsComplete').checked = bookTarget.isComplete;

  const submitButton = document.getElementById('bookFormSubmit');
  submitButton.innerHTML = 'Simpan Perubahan Buku';
}


function updateBook() {
  const title = document.getElementById('bookFormTitle').value;
  const author = document.getElementById('bookFormAuthor').value;
  const year = document.getElementById('bookFormYear').value;
  const isComplete = document.getElementById('bookFormIsComplete').checked;

  const bookTargetIndex = books.findIndex((book) => book.id === editingBookId);
  if (bookTargetIndex !== -1) {
    books[bookTargetIndex].title = title;
    books[bookTargetIndex].author = author;
    books[bookTargetIndex].year = Number(year);
    books[bookTargetIndex].isComplete = isComplete;
  }

  saveData();
  renderBooks(); ///ulangi render lagi

  editingBookId = null;
  const submitButton = document.getElementById('bookFormSubmit');
  submitButton.innerHTML = 'Masukkan Buku ke rak <span>Belum selesai dibaca</span>';
}

function searchBook() {
  const searchInput = document.getElementById('searchBookTitle').value.toLowerCase();
  if (searchInput === '') {
    renderBooks();
    return;
  }
  
  const filteredBooks = books.filter((book) => 
    book.title.toLowerCase().includes(searchInput)
  );
  
  renderBooks(filteredBooks);
}


window.addEventListener('DOMContentLoaded', () => {
  if (isStorageExist()) { ///cek storage lama ada atau belum
    loadDataFromStorage();
  }
  
  const submitForm = document.getElementById('bookForm');
  submitForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (editingBookId === null) {
      addBook();
    } else {
      updateBook();
    }
    
    submitForm.reset(); 
  });
  
  const searchForm = document.getElementById('searchBook');
  searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    searchBook();
  });
});