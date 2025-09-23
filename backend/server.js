const express = require('express');
const cors = require('cors');
const sequelize = require('./config/db'); // burada doğrudan sequelize örneği alıyoruz
const apiRoutes = require('./routes/api');
const machinesRoutes = require('./routes/machines');
const path = require('path');
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

app.use(express.urlencoded({ extended: true }))
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));


// API routes
app.use('/api', apiRoutes);
app.use('/machines', machinesRoutes);
// Test route
app.get('/', (req, res) => {
  res.json({ message: 'MMF Node.js Backend is running' });
});



const PORT = process.env.PORT || 5000;

sequelize.sync()
  .then(() => {
    console.log('Database synchronized successfully');
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('Database synchronization error:', err);
  });

