// Simple front-end logic with fetch to the REST API
const apiBase = '/api/todos';

const qs = s => document.querySelector(s);

const titleInput = qs('#title');
const descInput = qs('#desc');
const addBtn = qs('#addBtn');
const todosEl = qs('#todos');
const template = qs('#todo-template');

async function fetchTodos(){
  const res = await fetch(apiBase);
  return res.json();
}

async function createTodo(payload){
  const res = await fetch(apiBase, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to create');
  }
  return res.json();
}

async function updateTodo(id, payload){
  const res = await fetch(`${apiBase}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

async function toggleTodo(id){
  const res = await fetch(`${apiBase}/${id}/toggle`, { method: 'PATCH' });
  return res.json();
}

async function deleteTodo(id){
  const res = await fetch(`${apiBase}/${id}`, { method: 'DELETE' });
  return res.json();
}

function renderTodos(list){
  todosEl.innerHTML = '';
  if (!list.length) {
    todosEl.innerHTML = '<p style="color:#6b7280">No todos yet — add one!</p>';
    return;
  }
  list.slice().reverse().forEach(todo => {
    const node = template.content.cloneNode(true);
    const root = node.querySelector('.todo');
    const toggle = node.querySelector('.toggle');
    const title = node.querySelector('.title');
    const desc = node.querySelector('.description');
    const editBtn = node.querySelector('.edit');
    const delBtn = node.querySelector('.delete');

    title.textContent = todo.title;
    desc.textContent = todo.description || '';
    toggle.checked = !!todo.completed;
    if (todo.completed) root.classList.add('completed');

    // toggle
    toggle.addEventListener('change', async () => {
      try {
        const updated = await toggleTodo(todo.id);
        root.classList.toggle('completed', updated.completed);
      } catch (e) {
        alert('Could not toggle todo');
      }
    });

    // delete
    delBtn.addEventListener('click', async () => {
      if (!confirm('Delete this todo?')) return;
      try {
        await deleteTodo(todo.id);
        loadAndRender();
      } catch (e) {
        alert('Delete failed');
      }
    });

    // edit
    editBtn.addEventListener('click', () => {
      openEditModal(todo);
    });

    todosEl.appendChild(node);
  });
}

function openEditModal(todo) {
  // simple inline edit: replace the content with inputs
  const container = document.createElement('div');
  container.className = 'todo editing';
  container.style.display = 'flex';
  container.style.gap = '12px';
  container.style.alignItems = 'center';
  container.style.padding = '12px';

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = !!todo.completed;

  const content = document.createElement('div');
  content.style.flex = '1';

  const titleInput = document.createElement('input');
  titleInput.type = 'text';
  titleInput.value = todo.title;
  titleInput.style.padding = '8px';
  titleInput.style.width = '100%';
  titleInput.style.marginBottom = '6px';

  const descInput = document.createElement('input');
  descInput.type = 'text';
  descInput.value = todo.description || '';
  descInput.style.padding = '8px';
  descInput.style.width = '100%';

  content.appendChild(titleInput);
  content.appendChild(descInput);

  const actions = document.createElement('div');

  const save = document.createElement('button');
  save.textContent = 'Save';
  save.addEventListener('click', async () => {
    const payload = {
      title: titleInput.value,
      description: descInput.value,
      completed: checkbox.checked
    };
    try {
      await updateTodo(todo.id, payload);
      loadAndRender();
    } catch (e) {
      alert('Update failed: ' + (e.message || ''));
    }
  });

  const cancel = document.createElement('button');
  cancel.textContent = 'Cancel';
  cancel.addEventListener('click', () => loadAndRender());

  actions.appendChild(save);
  actions.appendChild(cancel);

  container.appendChild(checkbox);
  container.appendChild(content);
  container.appendChild(actions);

  todosEl.prepend(container);
}

async function loadAndRender(){
  try {
    const list = await fetchTodos();
    renderTodos(list);
  } catch (e) {
    todosEl.innerHTML = '<p style="color:var(--danger)">Could not load todos</p>';
  }
}

addBtn.addEventListener('click', async () => {
  const title = titleInput.value.trim();
  const desc = descInput.value.trim();
  if (!title) {
    alert('Please enter a title');
    return;
  }
  try {
    await createTodo({ title, description: desc });
    titleInput.value = '';
    descInput.value = '';
    loadAndRender();
  } catch (e) {
    alert('Failed to add todo');
  }
});

// allow Enter to add
titleInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addBtn.click();
});
descInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addBtn.click();
});

// initial load
loadAndRender();
