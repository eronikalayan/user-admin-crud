// CRUD handlers for /api/users.
// Express 5 forwards errors from async handlers to errorHandler automatically,
// so no try/catch is needed here (duplicate email -> 409, invalid data -> 400).

import User from '../models/User.js';
// TODO #21: replace the User import with:
//   import * as userRepository from '../repositories/userRepository.js';
//   import { logActivity, diffUser } from '../services/activityService.js';
//   and delete pickUserFields() (validateUser middleware cleans req.body instead).

const NOT_FOUND = { error: 'User not found' };

function pickUserFields({ fullName, email, role, status } = {}) {
  return { fullName, email, role, status };
}

export async function getUsers(req, res) {
  // TODO #22: const users = await userRepository.findAll();
  const users = await User.find().sort({ createdAt: 1 });
  res.json(users);
}

export async function getUser(req, res) {
  // TODO #23: const user = await userRepository.findById(req.params.id);
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json(NOT_FOUND);
  res.json(user);
}

export async function createUser(req, res) {
  // TODO #24: create with userRepository.create(req.body), then logActivity('user.created', user)
  const user = await User.create(pickUserFields(req.body));
  res.status(201).json(user);
}

export async function updateUser(req, res) {
  // TODO #25: load `before`, update, then logActivity('user.updated', user, diffUser(before, user))
  const user = await User.findByIdAndUpdate(req.params.id, pickUserFields(req.body), {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!user) return res.status(404).json(NOT_FOUND);
  res.json(user);
}

export async function deleteUser(req, res) {
  // TODO #26: userRepository.remove(id) returns the deleted user -> logActivity('user.deleted', user)
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json(NOT_FOUND);
  res.status(204).end();
}
