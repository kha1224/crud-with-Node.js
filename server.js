const express = require('express');
const mongoose = require('mongoose');
const app = express();
const PORT = 3000;

app.use(express.json());

//  MongoDB connection (no auth)
const MONGO_URI = 'mongodb://127.0.0.1:27017/cruddb'; // works with Compass too

mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log(' Connected to MongoDB'))
.catch(err => console.error(' MongoDB connection error:', err));

//  Dynamic Schema Cache
const models = {};

// Function to get or create a Mongoose model dynamically
function getModel(resource) {
  if (!models[resource]) {
    const schema = new mongoose.Schema({}, { strict: false }); // flexible fields
    models[resource] = mongoose.model(resource, schema);
  }
  return models[resource];
}

//  Root route
app.get('/', (req, res) => {
  res.send(' Dynamic CRUD API connected to MongoDB — use /books or /users');
});

// GET all items
app.get('/:resource', async (req, res) => {
  const Model = getModel(req.params.resource);
  const items = await Model.find();
  res.json(items);
});

//  POST new item
app.post('/:resource', async (req, res) => {
  const Model = getModel(req.params.resource);
  const newItem = new Model(req.body);
  await newItem.save();
  res.status(201).json(newItem);
});

// PUT update item
app.put('/:resource/:id', async (req, res) => {
  const Model = getModel(req.params.resource);
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid ID format' });
  }

  const updatedItem = await Model.findByIdAndUpdate(id, req.body, { new: true });
  if (!updatedItem) return res.status(404).json({ message: 'Item not found' });
  res.json(updatedItem);
});

// DELETE item
app.delete('/:resource/:id', async (req, res) => {
  const Model = getModel(req.params.resource);
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid ID format' });
  }

  const deleted = await Model.findByIdAndDelete(id);
  if (!deleted) return res.status(404).json({ message: 'Item not found' });
  res.json({ message: 'Item deleted successfully' });
  
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
