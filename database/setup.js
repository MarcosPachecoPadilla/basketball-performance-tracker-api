const { sequelize } = require('./index');

// Connect to the database and create tables
async function setupDatabase() {
    try {
        await sequelize.authenticate();
        console.log('Database connection successful.');

        await sequelize.sync();
        console.log('Database tables created successfully.');
    } catch (error) {
        console.error('Database setup failed:', error.message);
        process.exitCode = 1;
    } finally {
        await sequelize.close();
    }
}

setupDatabase();