const Product = require('../models/Product.js');

// @desc    Fetch all products
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
    try {
        const keyword = req.query.keyword
            ? {
                $or: [
                    {
                        name: {
                            $regex: req.query.keyword,
                            $options: 'i',
                        },
                    },
                    {
                        category: {
                            $regex: req.query.keyword,
                            $options: 'i',
                        },
                    },
                    {
                        brand: {
                            $regex: req.query.keyword,
                            $options: 'i',
                        },
                    },
                ],
            }
            : {};

        const products = await Product.find({ ...keyword });
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Fetch single product
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (product) {
            res.json(product);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    getProducts,
    getProductById
};
