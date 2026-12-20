const crypto = require('crypto');
const storage = require('./storage');
const { validate } = require('./validate');
const { sendJson, sendNoContent, parseBody, HttpError } = require('./utils');

const COLLECTION_PATH = '/api/tasks';

async function findTask(id) {
  const tasks = await storage.readAll();
  const index = tasks.findIndex((task) => task.id === id);
  if (index === -1) throw new HttpError(404, 'Task not found');
  return { tasks, index };
}

async function readValidBody(req, options) {
  const body = await parseBody(req);
  const { errors, data } = validate(body, options);
  if (errors.length > 0) throw new HttpError(400, 'Validation failed', errors);
  return data;
}

function info(req, res) {
  sendJson(res, 200, {
    data: {
      fullName: 'Arslan Kozhabekov',
      group: 'SE-2536',
      variant: 0,
      resource: 'tasks',
      endpoints: [
        { method: 'GET', path: '/', description: 'API info' },
        { method: 'GET', path: COLLECTION_PATH, description: 'List tasks, optional ?status=<value>' },
        { method: 'GET', path: `${COLLECTION_PATH}/:id`, description: 'Get one task' },
        { method: 'POST', path: COLLECTION_PATH, description: 'Create a task' },
        { method: 'PUT', path: `${COLLECTION_PATH}/:id`, description: 'Replace a task' },
        { method: 'PATCH', path: `${COLLECTION_PATH}/:id`, description: 'Update fields of a task' },
        { method: 'DELETE', path: `${COLLECTION_PATH}/:id`, description: 'Delete a task' },
      ],
    },
  });
}

async function list(req, res, { searchParams }) {
  let tasks = await storage.readAll();
  const status = searchParams.get('status');
  if (status !== null) {
    tasks = tasks.filter((task) => task.status.toLowerCase() === status.toLowerCase());
  }
  sendJson(res, 200, { count: tasks.length, data: tasks });
}

async function getOne(req, res, { params }) {
  const { tasks, index } = await findTask(params.id);
  sendJson(res, 200, { data: tasks[index] });
}

async function create(req, res) {
  const data = await readValidBody(req);
  const now = new Date().toISOString();
  const task = { id: crypto.randomUUID(), ...data, createdAt: now, updatedAt: now };
  const tasks = await storage.readAll();
  tasks.push(task);
  await storage.writeAll(tasks);
  sendJson(res, 201, { data: task }, { Location: `${COLLECTION_PATH}/${task.id}` });
}

async function replace(req, res, { params }) {
  const { tasks, index } = await findTask(params.id);
  const data = await readValidBody(req);
  const { id, createdAt } = tasks[index];
  tasks[index] = { id, ...data, createdAt, updatedAt: new Date().toISOString() };
  await storage.writeAll(tasks);
  sendJson(res, 200, { data: tasks[index] });
}

async function update(req, res, { params }) {
  const { tasks, index } = await findTask(params.id);
  const data = await readValidBody(req, { partial: true });
  tasks[index] = { ...tasks[index], ...data, updatedAt: new Date().toISOString() };
  await storage.writeAll(tasks);
  sendJson(res, 200, { data: tasks[index] });
}

async function remove(req, res, { params }) {
  const { tasks, index } = await findTask(params.id);
  tasks.splice(index, 1);
  await storage.writeAll(tasks);
  sendNoContent(res);
}

module.exports = { info, list, getOne, create, replace, update, remove };
