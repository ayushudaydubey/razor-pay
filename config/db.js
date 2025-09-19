const mongoose = require('mongoose');


const dotenv = require('dotenv')
dotenv.config();


function connectToDb() {
    mongoose.connect(process.env.MONGODB_URI)
        .then(() => console.log('MongoDB connected'))
        .catch((err) => console.log(err));
}


module.exports = connectToDb;