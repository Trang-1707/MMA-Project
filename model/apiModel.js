const mongoose = require('mongoose'); //Làm model chung 1 file

//model 1
const producerSchema = new mongoose.Schema({
    name: {
        type: String,
        require: [true, "Producer name is required"]
    }
}, { timestamps: true })

//cách export model riêng lẻ
const Producer = mongoose.model('Producer', producerSchema);


//model 2
const directorSchema = new mongoose.Schema({
    fullname: {
        type: String,
        require: [true, "Director name is required"]
    },
    dob: {
        type: Date
    },
    nationality: {
        type: String
    }
}, { timestamps: true })

const Director = mongoose.model('Director', directorSchema);


//model 1
const starSchema = new mongoose.Schema({
    fullname: {
        type: String,
        require: [true, "Star name is required"]
    },
    male: {
        type: Boolean
    },
    dob: {
        type: Date
    },
    nationality: {
        type: String
    }
}, { timestamps: true })

const Star = mongoose.model('Star', starSchema);

const movieSchema = new mongoose.Schema({
    title: {
        type: String,
    },
    release: {
        type: Date
    },
    description: {
        type: String
    },
    producer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Producer',
        required: true,
    },
    director: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Director',
        required: true,
    },
    genres: [{
        type: String
    }],
    stars: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Star',
        required: true,
    }]
}, { timestamps: true })

const Movie = mongoose.model('Movie', movieSchema);

// export tổng
module.exports = { Producer, Director, Star, Movie };