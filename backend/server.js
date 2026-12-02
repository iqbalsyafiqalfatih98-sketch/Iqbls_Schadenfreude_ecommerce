const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

let products = [
  { id: 1, name: "Buku Tulis", price: 5000, stock: 50 },
  { id: 2, name: "Pulpen", price: 3000, stock: 40 },
  { id: 3, name: "Tas Sekolah", price: 75000, stock: 10 },
  { id: 4, name: "Tempat Pensil", price: 15000, stock: 20 }
];

let orders = [];

// Get all products
app.get('/api/products', (req, res) => {
    res.json(products);
});

// Get product by id
app.get('/api/products/:id', (req, res) => {
    const product = products.find(
        (item) => item.id === Number(req.params.id)
    );
    if (!product){
        return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
});

// Create order (Endpoint POST utama yang benar)
app.post('/api/orders', (req, res) => {
    const { customer, items } = req.body;
    
    if (!customer || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
            message: "Invalid order data"
        });
    }
    
    let total = 0;
    const orderItems = [];

    for (const item of items) {
        const product = products.find(
            (p) => p.id === Number(item.productId)
        );
        const quantity = Number(item.quantity);

        if (!product || !Number.isInteger(quantity) || quantity <= 0) {
            return res.status(404).json({
                message: "Produk tidak ditemukan atau jumlah barang tidak valid"
            });
        }
        if (product.stock < quantity) {
            return res.status(400).json({
                message: `Stok ${product.name} tidak cukup`
            });
        }

        orderItems.push({
            productId: product.id,
            name: product.name,
            price: product.price,
            quantity,
            subtotal: product.price * quantity
        });
        total += product.price * quantity;
    }

    // Kurangi stok setelah dibeli
    for (const item of orderItems) {
        const product = products.find(
            (p) => p.id === item.productId
        );
        product.stock -= item.quantity;
    }

    const newOrder = {
        id: orders.length + 1,
        customer,
        items: orderItems,
        total,
        date: new Date().toISOString()
    };
    
    orders.push(newOrder);

    res.status(201).json({
        message: "Order berhasil dibuat",
        order: newOrder
    });
});

// Menampilkan semua order
app.get('/api/orders', (req, res) => {
    res.json(orders);
});

app.listen(3000, () => {
    console.log('Server berjalan di http://localhost:3000');
});