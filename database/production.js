const bcrypt = require('bcryptjs');
const { sequelize, User } = require('./index');

// Set up the production database and create a coach
async function setupProduction() {
    try {
        if (process.env.NODE_ENV !== 'production') {
            throw new Error('Production environment required');
        }

        const email = process.env.COACH_EMAIL;
        const password = process.env.COACH_PASSWORD;

        if (!email || !password || password.length < 12 ||
            Buffer.byteLength(password, 'utf8') > 72) {
            throw new Error('Valid coach credentials are required');
        }

        await sequelize.authenticate();
        await sequelize.sync();

        const existingCoach = await User.findOne({
            where: { email: email }
        });

        if (!existingCoach) {
            const hashedPassword = await bcrypt.hash(password, 10);

            await User.create({
                name: 'Coach Smith',
                email: email,
                password: hashedPassword,
                role: 'coach'
            });

            console.log('Coach account created successfully.');
        } else if (existingCoach.role !== 'coach') {
            throw new Error('Coach email is already in use');
        } else {
            console.log('Coach account already exists.');
        }

        console.log('Production database ready.');
    } catch (error) {
        console.error('Production setup failed:', error.message);
        process.exitCode = 1;
    } finally {
        await sequelize.close();
    }
}

setupProduction();