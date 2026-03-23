// backend/src/seeders/runSeeders.js
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../modules/users/user.model');
const Product = require('../modules/products/product.model');
const Supplier = require('../modules/suppliers/supplier.model');

const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    await Supplier.deleteMany({});

    console.log('Cleared existing data');

    // Create users
    const users = await User.create([
      {
        name: 'Admin User',
        email: 'admin@fusionbooks.com',
        password: 'admin123',
        role: 'admin',
        isActive: true,
      },
      {
        name: 'Cashier User',
        email: 'cashier@fusionbooks.com',
        password: 'cashier123',
        role: 'cashier',
        isActive: true,
      },
      {
        name: 'Warehouse Manager',
        email: 'warehouse@fusionbooks.com',
        password: 'warehouse123',
        role: 'warehouse',
        isActive: true,
      },
    ]);

    console.log('Created users');

    // Create suppliers with correct structure
    const suppliers = await Supplier.create([
      {
        name: 'Tech Distributors Ltd',
        code: 'SUP-0001',
        contact: {
          phone: '+254700123456',
          email: 'info@techdistributors.com',
          alternativePhone: '+254711123456',
        },
        address: {
          street: 'Mombasa Road',
          city: 'Nairobi',
          country: 'Kenya',
          postalCode: '00100',
        },
        taxInfo: {
          taxId: 'P0510123456',
          taxType: 'VAT',
          taxRate: 16,
        },
        paymentTerms: 'net_30',
        notes: 'Preferred supplier for electronics',
        isActive: true,
        rating: 4.5,
      },
      {
        name: 'Office Supplies Co',
        code: 'SUP-0002',
        contact: {
          phone: '+254711789012',
          email: 'sales@officesupplies.com',
          alternativePhone: '+254722789012',
        },
        address: {
          street: 'Kimathi Street',
          city: 'Nairobi',
          country: 'Kenya',
          postalCode: '00200',
        },
        taxInfo: {
          taxId: 'P0510234567',
          taxType: 'VAT',
          taxRate: 16,
        },
        paymentTerms: 'net_15',
        notes: 'Office stationery and supplies',
        isActive: true,
        rating: 4.2,
      },
      {
        name: 'Kitchen Essentials Ltd',
        code: 'SUP-0003',
        contact: {
          phone: '+254733456789',
          email: 'orders@kitchenessentials.com',
          alternativePhone: '+254744456789',
        },
        address: {
          street: 'Enterprise Road',
          city: 'Nairobi',
          country: 'Kenya',
          postalCode: '00500',
        },
        taxInfo: {
          taxId: 'P0510345678',
          taxType: 'VAT',
          taxRate: 16,
        },
        paymentTerms: 'net_30',
        notes: 'Kitchenware and appliances',
        isActive: true,
        rating: 4.0,
      },
    ]);

    console.log('Created suppliers');

    // Create products with proper supplier references
    const products = await Product.create([
      {
        name: 'Wireless Mouse',
        description: 'Ergonomic wireless mouse with USB receiver, 2.4GHz wireless technology',
        category: 'Electronics',
        price: 1500,
        cost: 1000,
        stock: 50,
        lowStockThreshold: 10,
        sku: 'ELEC-001',
        barcode: '123456789012',
        supplier: suppliers[0]._id,
        isActive: true,
      },
      {
        name: 'Mechanical Keyboard',
        description: 'RGB mechanical gaming keyboard with blue switches',
        category: 'Electronics',
        price: 4500,
        cost: 3000,
        stock: 30,
        lowStockThreshold: 5,
        sku: 'ELEC-002',
        barcode: '123456789013',
        supplier: suppliers[0]._id,
        isActive: true,
      },
      {
        name: 'A4 Copy Paper (Ream)',
        description: '80gsm white copy paper, 500 sheets per ream, high quality',
        category: 'Stationery',
        price: 500,
        cost: 350,
        stock: 200,
        lowStockThreshold: 20,
        sku: 'STAT-001',
        barcode: '123456789014',
        supplier: suppliers[1]._id,
        isActive: true,
      },
      {
        name: 'Ballpoint Pens (Box of 50)',
        description: 'Blue ink ballpoint pens, smooth writing, box of 50 pieces',
        category: 'Stationery',
        price: 750,
        cost: 500,
        stock: 150,
        lowStockThreshold: 20,
        sku: 'STAT-002',
        barcode: '123456789015',
        supplier: suppliers[1]._id,
        isActive: true,
      },
      {
        name: 'Non-stick Frying Pan',
        description: '28cm non-stick frying pan, scratch-resistant coating',
        category: 'Kitchen',
        price: 2200,
        cost: 1500,
        stock: 40,
        lowStockThreshold: 8,
        sku: 'KITC-001',
        barcode: '123456789016',
        supplier: suppliers[2]._id,
        isActive: true,
      },
      {
        name: 'Wooden Toy Blocks',
        description: '100-piece wooden building blocks, educational toy for children',
        category: 'Toys',
        price: 1800,
        cost: 1200,
        stock: 25,
        lowStockThreshold: 5,
        sku: 'TOYS-001',
        barcode: '123456789017',
        supplier: suppliers[0]._id,
        isActive: true,
      },
      {
        name: 'Stainless Steel Water Bottle',
        description: '500ml insulated stainless steel water bottle, keeps drinks hot/cold',
        category: 'Kitchen',
        price: 1200,
        cost: 800,
        stock: 60,
        lowStockThreshold: 10,
        sku: 'KITC-002',
        barcode: '123456789018',
        supplier: suppliers[2]._id,
        isActive: true,
      },
      {
        name: 'Notebook (A5)',
        description: 'Hardcover A5 notebook, 192 pages, dotted grid',
        category: 'Stationery',
        price: 350,
        cost: 200,
        stock: 300,
        lowStockThreshold: 30,
        sku: 'STAT-003',
        barcode: '123456789019',
        supplier: suppliers[1]._id,
        isActive: true,
      },
      {
        name: 'USB-C Hub',
        description: '7-in-1 USB-C hub with HDMI, USB 3.0, SD card reader',
        category: 'Electronics',
        price: 3500,
        cost: 2500,
        stock: 25,
        lowStockThreshold: 5,
        sku: 'ELEC-003',
        barcode: '123456789020',
        supplier: suppliers[0]._id,
        isActive: true,
      },
      {
        name: 'Plush Teddy Bear',
        description: 'Soft plush teddy bear, 12 inches, suitable for all ages',
        category: 'Toys',
        price: 950,
        cost: 600,
        stock: 45,
        lowStockThreshold: 8,
        sku: 'TOYS-002',
        barcode: '123456789021',
        supplier: suppliers[0]._id,
        isActive: true,
      },
    ]);

    console.log('Created products');

    // Link products to suppliers in the suppliers' productsSupplied array
    for (const supplier of suppliers) {
      const supplierProducts = products.filter(
        p => p.supplier && p.supplier.toString() === supplier._id.toString()
      );
      
      supplier.productsSupplied = supplierProducts.map(p => ({
        productId: p._id,
        productName: p.name,
        sku: p.sku,
        lastPrice: p.cost,
      }));
      
      supplier.totalPurchases = supplierProducts.length;
      supplier.totalSpent = supplierProducts.reduce((sum, p) => sum + (p.cost * p.stock), 0);
      supplier.lastOrderDate = new Date();
      
      await supplier.save();
    }

    console.log('Linked products to suppliers');
    console.log('✅ Database seeded successfully!');
    console.log('\n📊 Summary:');
    console.log(`   - Users: ${users.length}`);
    console.log(`   - Suppliers: ${suppliers.length}`);
    console.log(`   - Products: ${products.length}`);
    console.log('\n🔐 Login Credentials:');
    console.log('   Admin: admin@fusionbooks.com / admin123');
    console.log('   Cashier: cashier@fusionbooks.com / cashier123');
    console.log('   Warehouse: warehouse@fusionbooks.com / warehouse123');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();