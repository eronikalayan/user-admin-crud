const storageKey = 'user-admin-directory-v1';
const samples = [
  { id: 'sample-1', fullName: 'Avery Morgan', email: 'avery@example.com', role: 'Admin', status: 'Active' },
  { id: 'sample-2', fullName: 'Jordan Lee', email: 'jordan@example.com', role: 'Member', status: 'Active' },
  { id: 'sample-3', fullName: 'Taylor Reed', email: 'taylor@example.com', role: 'Member', status: 'Inactive' },
];

const get = (id) => document.getElementById(id);
const table = get('users');
const search = get('search');
const editor = get('editor');
const confirmation = get('confirm');
const form = get('user-form');
const formError = get('form-error');
const notice = get('notice');
let users = samples;
let editingId;
let deletingId;

function loadUsers() {
  try {
    const stored = localStorage.getItem(storageKey);
    users = stored === null ? samples : JSON.parse(stored);
  } catch {
    notice.textContent = 'Saved users could not be loaded.';
  }
}

function saveUsers(next, message, onError) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(next));
  } catch {
    onError('Changes could not be saved in this browser.');
    return false;
  }
  users = next;
  render();
  notice.textContent = message;
  return true;
}

function element(tag, content, className) {
  const node = document.createElement(tag);
  node.textContent = content;
  if (className) node.className = className;
  return node;
}

function action(label, user, handler) {
  const button = element('button', label);
  button.setAttribute('aria-label', label + ' ' + user.fullName);
  button.addEventListener('click', () => handler(user));
  return button;
}

function render() {
  const query = search.value.trim().toLowerCase();
  const visible = users.filter(({ fullName, email }) =>
    fullName.toLowerCase().includes(query) || email.toLowerCase().includes(query)
  );
  table.replaceChildren();
  for (const user of visible) {
    const row = table.insertRow();
    row.insertCell().append(element('strong', user.fullName), element('span', user.email, 'email'));
    row.insertCell().textContent = user.role;
    row.insertCell().append(element('span', user.status, user.status === 'Active' ? 'status active' : 'status'));
    row.insertCell().append(action('Edit', user, openEditor), action('Delete', user, openDelete));
  }
  get('count').textContent = query ? visible.length + ' of ' + users.length + ' users' :
    users.length + (users.length === 1 ? ' user' : ' users');
  get('empty').hidden = visible.length > 0;
  get('empty').textContent = query ? 'No users match your search.' : 'No users yet. Add a user to get started.';
}

function openEditor(user) {
  form.reset();
  formError.hidden = true;
  editingId = user?.id;
  get('editor-title').textContent = user ? 'Edit user' : 'Add user';
  if (user) {
    for (const field of ['fullName', 'email', 'role', 'status']) {
      form.elements[field].value = user[field];
    }
  }
  editor.showModal();
}

function openDelete(user) {
  deletingId = user.id;
  get('delete-description').textContent = 'Remove ' + user.fullName + ' from the user directory?';
  confirmation.showModal();
}

function showFormError(message) {
  formError.textContent = message;
  formError.hidden = false;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const { fullName, email, role, status } = Object.fromEntries(new FormData(form));
  if (!fullName.trim()) {
    showFormError('Enter a full name.');
    return;
  }
  if (users.some((user) => user.id !== editingId && user.email.toLowerCase() === email.trim().toLowerCase())) {
    showFormError('A user with this email already exists.');
    return;
  }
  if (editingId && !users.some((user) => user.id === editingId)) {
    showFormError('This user has already been removed.');
    return;
  }
  const updated = { id: editingId ?? crypto.randomUUID(), fullName: fullName.trim(), email: email.trim(), role, status };
  const next = editingId ? users.map((user) => user.id === editingId ? updated : user) : [...users, updated];
  if (saveUsers(next, editingId ? 'User updated.' : 'User added.', showFormError)) {
    editor.close();
    get('add').focus();
  }
});

get('delete-user').addEventListener('click', () => {
  if (saveUsers(users.filter((user) => user.id !== deletingId), 'User deleted.', (message) => {
    get('delete-description').textContent = message;
  })) {
    confirmation.close();
    get('add').focus();
  }
});

document.querySelectorAll('[data-close]').forEach((button) => {
  button.addEventListener('click', () => button.closest('dialog').close());
});
get('add').addEventListener('click', () => openEditor());
search.addEventListener('input', render);
window.addEventListener('storage', (event) => {
  if (event.key === storageKey || event.key === null) {
    loadUsers();
    render();
  }
});
loadUsers();
render();
