const express = require('express');
const methodOverride = require('method-override');
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const Tree = require('./models/tree');

const app = express();
const PORT = process.env.PORT || 3000;
const TEMPLATE_ASSETS = path.join(__dirname, 'public', 'assets');
const publicUploadPath = path.join(__dirname, 'public', 'uploads');
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, publicUploadPath),
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const cleaned = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    cb(null, `${timestamp}-${cleaned}`);
  }
});
const upload = multer({ storage });

mongoose
  .connect('mongodb://127.0.0.1:27017/TreeShop', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    writeConcern: { w: 1 }
  })
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use('/assets', express.static(TEMPLATE_ASSETS));
app.use('/uploads', express.static(publicUploadPath));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', async (req, res) => {
  try {
    const trees = await Tree.find().sort({ createdAt: -1 });
    res.render('trees/list', { trees, activePage: 'trees', title: 'TreeShop' });
  } catch (error) {
    console.error('Error fetching trees:', error);
    res.status(500).send('Error fetching trees');
  }
});

app.get('/trees', async (req, res) => {
  try {
    const trees = await Tree.find().sort({ createdAt: -1 });
    res.render('trees/list', { trees, activePage: 'trees', title: 'TreeShop' });
  } catch (error) {
    console.error('Error fetching trees:', error);
    res.status(500).send('Error fetching trees');
  }
});

app.get('/trees/new', (req, res) => {
  res.render('trees/form', {
    tree: {},
    pageTitle: 'Add a new tree',
    formAction: '/trees',
    submitLabel: 'Add',
    errors: {},
    title: 'Add a new tree'
  });
});

app.post('/trees', upload.single('imageFile'), async (req, res) => {
  const { treename, description, image } = req.body;
  const imagePath = req.file ? `/uploads/${req.file.filename}` : (image || '');
  const tree = new Tree({ treename, description, image: imagePath });
  const errors = {};

  if (!treename || !treename.trim()) {
    errors.treename = 'Tree Name is required.';
  }
  if (!description || !description.trim()) {
    errors.description = 'Description is required.';
  }

  if (Object.keys(errors).length) {
    return res.render('trees/form', {
      tree: { treename, description, image: imagePath },
      pageTitle: 'Add a new tree',
      formAction: '/trees',
      submitLabel: 'Add',
      errors,
      title: 'Add a new tree'
    });
  }

  try {
    await tree.save();
    res.redirect('/trees');
  } catch (error) {
    console.error('Error creating tree:', error);
    res.status(500).send('Error creating tree');
  }
});

app.get('/trees/:id/edit', async (req, res) => {
  try {
    const tree = await Tree.findById(req.params.id);
    if (!tree) {
      return res.redirect('/trees');
    }
    res.render('trees/form', {
      tree,
      pageTitle: 'Edit tree',
      formAction: `/trees/${tree._id}?_method=PUT`,
      submitLabel: 'Save',
      errors: {},
      title: 'Edit tree'
    });
  } catch (error) {
    console.error('Error fetching tree for edit:', error);
    res.status(500).send('Error fetching tree for edit');
  }
});

app.put('/trees/:id', upload.single('imageFile'), async (req, res) => {
  const { treename, description, image } = req.body;
  try {
    const tree = await Tree.findById(req.params.id);
    if (!tree) {
      return res.redirect('/trees');
    }

    const imagePath = req.file ? `/uploads/${req.file.filename}` : (image || tree.image || '');
    const errors = {};

    if (!treename || !treename.trim()) {
      errors.treename = 'Tree Name is required.';
    }
    if (!description || !description.trim()) {
      errors.description = 'Description is required.';
    }

    if (Object.keys(errors).length) {
      return res.render('trees/form', {
        tree: { ...tree.toObject(), treename, description, image: imagePath },
        pageTitle: 'Edit tree',
        formAction: `/trees/${tree._id}?_method=PUT`,
        submitLabel: 'Save',
        errors,
        title: 'Edit tree'
      });
    }

    tree.treename = treename;
    tree.description = description;
    tree.image = imagePath;
    await tree.save();
    res.redirect('/trees');
  } catch (error) {
    console.error('Error updating tree:', error);
    res.status(500).send('Error updating tree');
  }
});

app.post('/trees/reset', async (req, res) => {
  try {
    await Tree.deleteMany({}).setOptions({ writeConcern: { w: 1 } });
    res.redirect('/trees');
  } catch (error) {
    console.error('Error resetting trees:', error);
    res.status(500).send('Error resetting trees');
  }
});

app.delete('/trees/:id', async (req, res) => {
  try {
    await Tree.findByIdAndDelete(req.params.id);
    res.redirect('/trees');
  } catch (error) {
    console.error('Error deleting tree:', error);
    res.status(500).send('Error deleting tree');
  }
});

app.get('/about', (req, res) => {
  res.render('about', { activePage: 'about', title: 'About Us' });
});

app.listen(PORT, () => {
  console.log(`TreeShop app is running on http://localhost:${PORT}`);
});
