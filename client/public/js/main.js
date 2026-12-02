// UI logic: renders the user table, handles the add/edit and delete dialogs.
// Data goes through usersApi (js/api.js).

const byId = (id) => document.getElementById(id);

const table = byId('users');
const searchInput = byId('search');
const countLabel = byId('count');
const emptyMessage = byId('empty');
const notice = byId('notice');
const addButton = byId('add');

const editorDialog = byId('editor');
const editorTitle = byId('editor-title');
const userForm = byId('user-form');
const formError = byId('form-error');
const saveButton = byId('save-user');

const deleteDialog = byId('confirm');
const deleteDescription = byId('delete-description');
const deleteButton = byId('delete-user');

const USER_FIELDS = ['fullName', 'email', 'role', 'status'];

let users = [];
let editingId = null;
let deletingId = null;

function createElement(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function createActionButton(label, user, onClick) {
  const button = createElement('button', label);
  button.setAttribute('aria-label', `${label} ${user.fullName}`);
  button.addEventListener('click', () => onClick(user));
  return button;
}

function showNotice(message) {
  notice.textContent = message;
}

function showFormError(message) {
  formError.textContent = message;
  formError.hidden = false;
}

function renderUsers() {
  const query = searchInput.value.trim().toLowerCase();
  const visible = users.filter(({ fullName, email }) =>
    fullName.toLowerCase().includes(query) || email.toLowerCase().includes(query),
  );

  table.replaceChildren();
  for (const user of visible) {
    const row = table.insertRow();
    row.insertCell().append(createElement('strong', user.fullName), createElement('span', user.email, 'email'));
    row.insertCell().textContent = user.role;
    row.insertCell().append(createElement('span', user.status, user.status === 'Active' ? 'status active' : 'status'));
    row.insertCell().append(
      createActionButton('Edit', user, openEditor),
      createActionButton('Delete', user, openDeleteDialog),
    );
  }

  const total = `${users.length} ${users.length === 1 ? 'user' : 'users'}`;
  countLabel.textContent = query ? `${visible.length} of ${total}` : total;
  emptyMessage.hidden = visible.length > 0;
  emptyMessage.textContent = query ? 'No users match your search.' : 'No users yet. Add a user to get started.';
}

async function loadUsers() {
  try {
    users = await usersApi.list();
    renderUsers();
  } catch (error) {
    showNotice(`Users could not be loaded: ${error.message}`);
  }
}

function openEditor(user) {
  userForm.reset();
  formError.hidden = true;
  editingId = user?.id ?? null;
  editorTitle.textContent = user ? 'Edit user' : 'Add user';
  if (user) {
    for (const field of USER_FIELDS) userForm.elements[field].value = user[field];
  }
  editorDialog.showModal();
}

function openDeleteDialog(user) {
  deletingId = user.id;
  deleteDescription.textContent = `Remove ${user.fullName} from the user directory?`;
  deleteDialog.showModal();
}

function readForm() {
  const values = Object.fromEntries(new FormData(userForm));
  return {
    fullName: values.fullName.trim(),
    email: values.email.trim(),
    role: values.role,
    status: values.status,
  };
}

// Quick checks for instant feedback. The server validates again and has the final say.
function findFormProblem({ fullName, email }) {
  if (!fullName) return 'Enter a full name.';
  const emailTaken = users.some((user) => user.id !== editingId && user.email.toLowerCase() === email.toLowerCase());
  if (emailTaken) return 'A user with this email already exists.';
  if (editingId && !users.some((user) => user.id === editingId)) return 'This user has already been removed.';
  return null;
}

async function handleSave(event) {
  event.preventDefault();
  const user = readForm();
  const problem = findFormProblem(user);
  if (problem) {
    showFormError(problem);
    return;
  }

  saveButton.disabled = true;
  try {
    if (editingId) {
      const saved = await usersApi.update(editingId, user);
      users = users.map((existing) => (existing.id === editingId ? saved : existing));
      showNotice('User updated.');
    } else {
      users = [...users, await usersApi.create(user)];
      showNotice('User added.');
    }
    renderUsers();
    editorDialog.close();
    addButton.focus();
  } catch (error) {
    showFormError(error.message);
  } finally {
    saveButton.disabled = false;
  }
}

async function handleDelete() {
  deleteButton.disabled = true;
  try {
    await usersApi.remove(deletingId);
    users = users.filter((user) => user.id !== deletingId);
    renderUsers();
    showNotice('User deleted.');
    deleteDialog.close();
    addButton.focus();
  } catch (error) {
    deleteDescription.textContent = error.message;
  } finally {
    deleteButton.disabled = false;
  }
}

addButton.addEventListener('click', () => openEditor());
searchInput.addEventListener('input', renderUsers);
userForm.addEventListener('submit', handleSave);
deleteButton.addEventListener('click', handleDelete);
document.querySelectorAll('[data-close]').forEach((button) => {
  button.addEventListener('click', () => button.closest('dialog').close());
});

loadUsers();
