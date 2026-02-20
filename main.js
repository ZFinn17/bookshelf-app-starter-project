const books = [];
const RENDER_EVENT = "render-book";
const STORAGE_KEY = "BOOKSHELF_APPS";

/* -- LOAD -- */
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("bookForm");

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const editingId = form.getAttribute("data-editing");

    if (editingId) {
      updateBook(editingId);
    } else {
      addBook();
    }
  });

  if (isStorageExist()) {
    loadData();
  }
});

/* -- UTIL -- */
function generateId() {
  return +new Date();
}

function findBook(id) {
  return books.find((b) => b.id == id);
}

function findIndex(id) {
  return books.findIndex((b) => b.id == id);
}

/* -- ADD -- */
function addBook() {
  const title = document.getElementById("bookFormTitle").value;
  const author = document.getElementById("bookFormAuthor").value;
  const year = document.getElementById("bookFormYear").value;
  const isComplete = document.getElementById("bookFormIsComplete").checked;

  const book = {
    id: generateId(),
    title,
    author,
    year,
    isComplete,
  };

  books.push(book);
  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
  document.getElementById("bookForm").reset();
}

/* -- EDIT -- */
function editBook(id) {
  const book = findBook(id);
  if (!book) return;

  document.getElementById("bookFormTitle").value = book.title;
  document.getElementById("bookFormAuthor").value = book.author;
  document.getElementById("bookFormYear").value = book.year;
  document.getElementById("bookFormIsComplete").checked = book.isComplete;

  const form = document.getElementById("bookForm");
  form.setAttribute("data-editing", id);

  document.querySelector("#bookForm button span").innerText = "Update Buku";

  document.getElementById("bookForm").scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
}

function updateBook(id) {
  const index = findIndex(id);
  if (index === -1) return;

  books[index].title = document.getElementById("bookFormTitle").value;
  books[index].author = document.getElementById("bookFormAuthor").value;
  books[index].year = document.getElementById("bookFormYear").value;
  books[index].isComplete =
    document.getElementById("bookFormIsComplete").checked;

  const form = document.getElementById("bookForm");
  form.removeAttribute("data-editing");
  form.reset();

  document.querySelector("#bookForm button span").innerText = "Masukkan Buku";

  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

/* -- TOGGLE -- */
function toggleBook(id) {
  const book = findBook(id);
  if (!book) return;

  book.isComplete = !book.isComplete;
  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

/* -- DELETE -- */
function deleteBook(id) {
  const index = findIndex(id);
  if (index === -1) return;

  books.splice(index, 1);
  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

/* -- RENDER -- */
document.addEventListener(RENDER_EVENT, () => {
  const incomplete = document.getElementById("incompleteBookList");
  const complete = document.getElementById("completeBookList");

  incomplete.innerHTML = "";
  complete.innerHTML = "";

  for (const book of books) {
    const bookEl = makeBook(book);
    book.isComplete ? complete.append(bookEl) : incomplete.append(bookEl);
  }
});

function makeBook(book) {
  const container = document.createElement("div");
  container.className = "book-item";
  container.setAttribute("data-bookid", book.id);
  container.setAttribute("data-testid", "bookItem");

  const title = document.createElement("h3");
  title.innerText = book.title;
  title.setAttribute("data-testid", "bookItemTitle");

  const author = document.createElement("p");
  author.innerText = `Penulis: ${book.author}`;
  author.setAttribute("data-testid", "bookItemAuthor");
  const year = document.createElement("p");
  year.innerText = `Tahun: ${book.year}`;
  year.setAttribute("data-testid", "bookItemYear");

  const btnWrap = document.createElement("div");
  btnWrap.className = "btn-wrap";

  /* Toggle */
  const toggleBtn = document.createElement("button");
  toggleBtn.className = "btn-item btn-toggle";
  toggleBtn.innerHTML = book.isComplete
    ? `<i class="fa-solid fa-rotate-left" data-testid="bookItemIsCompleteButon"></i>`
    : `<i class="fa-solid fa-check" data-testid="bookItemIsCompleteButon"></i>`;
  toggleBtn.onclick = () => toggleBook(book.id);

  /* Delete */
  const deleteBtn = document.createElement("button");
  deleteBtn.className = "btn-item btn-delete";
  deleteBtn.innerHTML = `<i class="fa-solid fa-trash" data-testid="bookItemDeleteButon"></i>`;
  deleteBtn.onclick = () => deleteBook(book.id);

  /* Edit */
  const editBtn = document.createElement("button");
  editBtn.className = "btn-item btn-edit";
  editBtn.innerHTML = `<i class="fa-solid fa-pen" data-testid="bookItemEditButon"></i>`;
  editBtn.onclick = () => editBook(book.id);

  btnWrap.append(toggleBtn, deleteBtn, editBtn);
  container.append(title, author, year, btnWrap);

  return container;
}

/* -- STORAGE -- */
function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

function loadData() {
  const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
  if (!data) return;

  books.push(...data);
  document.dispatchEvent(new Event(RENDER_EVENT));
}

function isStorageExist() {
  return typeof Storage !== "undefined";
}