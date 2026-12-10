const mongoose = require('mongoose');
const Product = require('../models/Product');

function validateProduct(body) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const quantity = Number(body.quantity);
  const price = Number(body.price);

  if (!name) return { error: 'Product name is required.' };
  if (!Number.isInteger(quantity) || quantity < 0) {
    return { error: 'Quantity must be a whole number of zero or more.' };
  }
  if (!Number.isFinite(price) || price < 0) {
    return { error: 'Price must be zero or more.' };
  }

  return { value: { name, quantity, price } };
}

function sendFailure(res, error, message) {
  console.error(message, error);
  res.status(500).json({ message });
}

async function listProducts(req, res) {
  try {
    const products = req.app.locals.useMemoryStore
      ? [...req.app.locals.memoryProducts].sort((a, b) => b.updatedAt - a.updatedAt)
      : await Product.find().sort({ updatedAt: -1 });
    res.json(products);
  } catch (error) {
    sendFailure(res, error, 'Unable to load products.');
  }
}

async function createProduct(req, res) {
  const result = validateProduct(req.body || {});
  if (result.error) return res.status(400).json({ message: result.error });

  try {
    const product = req.app.locals.useMemoryStore
      ? {
          _id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          ...result.value,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        }
      : await Product.create(result.value);

    if (req.app.locals.useMemoryStore) req.app.locals.memoryProducts.push(product);
    res.status(201).json(product);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    sendFailure(res, error, 'Unable to add product.');
  }
}

async function updateProduct(req, res) {
  const result = validateProduct(req.body || {});
  if (result.error) return res.status(400).json({ message: result.error });
  if (!req.app.locals.useMemoryStore && !mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid product ID.' });
  }

  try {
    let product;
    if (req.app.locals.useMemoryStore) {
      const products = req.app.locals.memoryProducts;
      const index = products.findIndex((item) => item._id === req.params.id);
      if (index !== -1) {
        products[index] = { ...products[index], ...result.value, updatedAt: Date.now() };
        product = products[index];
      }
    } else {
      product = await Product.findByIdAndUpdate(req.params.id, result.value, {
        new: true,
        runValidators: true,
      });
    }

    if (!product) return res.status(404).json({ message: 'Product not found.' });
    res.json(product);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    sendFailure(res, error, 'Unable to update product.');
  }
}

async function deleteProduct(req, res) {
  if (!req.app.locals.useMemoryStore && !mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid product ID.' });
  }

  try {
    let product;
    if (req.app.locals.useMemoryStore) {
      const products = req.app.locals.memoryProducts;
      product = products.find((item) => item._id === req.params.id);
      if (product) {
        req.app.locals.memoryProducts = products.filter((item) => item._id !== req.params.id);
      }
    } else {
      product = await Product.findByIdAndDelete(req.params.id);
    }

    if (!product) return res.status(404).json({ message: 'Product not found.' });
    res.json({ message: 'Product has been deleted.' });
  } catch (error) {
    sendFailure(res, error, 'Unable to delete product.');
  }
}

module.exports = {
  listProducts,
  createProduct,
  updateProduct,
  deleteProduct,
};
