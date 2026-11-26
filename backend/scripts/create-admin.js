
require('dotenv').config();

const mongoose = require('mongoose');

const User = require('../src/models/user.model');

const connect = require('../src/config/database');

async function main() {

    const email = process.argv[2]?.trim().toLowerCase();

    if (
        !email ||
        process.argv[3] !== '--confirm'
    ) {

        throw new Error(
            'Usage: node scripts/create-admin.js email@example.com --confirm'
        );

    }

    await connect();

    const user = await User.findOneAndUpdate(

        {
            email
        },

        {
            $set: {
                role: 'admin'
            }
        },

        {
            new: true
        }

    );

    if (!user) {

        throw new Error(
            'Register the trusted admin account first.'
        );

    }

    console.log(
        'Admin access granted to:',
        user.email
    );

}

main()

    .catch(err => {

        console.error(err.message);

        process.exitCode = 1;

    })

    .finally(() => mongoose.disconnect());
