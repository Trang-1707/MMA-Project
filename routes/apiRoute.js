const express = require("express");
const router = express.Router();
const { Movie, Director, Star, Producer } = require("../model/apiModel");

router.get("/api/movie/list", async (req, res) => {
    try {
        const movie = await Movie.find().populate("stars").populate("producer").populate("director")
        const result = movie.map(mv => ({
            _id: mv._id,
            title: mv.title,
            release: mv.release,
            description: mv.description,
            producer: mv?.producer?.name,
            director: mv?.director?.fullname,
            genres: mv.genres,
            stars: mv?.stars?.map(s => s?.fullname)
        }))
        return res.status(200).json(result)
    } catch (error) {
        return res.status(500).json({ message: "Lỗi server", error: error.message })
    }
})

router.get("/api/movie/count-by-director/:directorName", async (req, res) => {
    try {
        const directorName = req.params.directorName
        const director = await Director.findOne({ fullname: directorName })
        if (!director) {
            return res.status(404).json({
                error: {
                    status: 404,
                    message: "This director name does not exist"
                }
            })
        }
        const count = await Movie.countDocuments({ director: director._id })
        return res.status(200).json({
            director: directorName,
            numberOfMovies: count
        })
    } catch (error) {
        return res.status(500).json({ message: "Lỗi server", error: error.message })
    }
})

router.put("/api/movie/:movieId/add-star", async (req, res) => {
    try {
        const movieId = req.params.movieId
        const starId = req.body
        const updateMovie = await Movie.findOneAndUpdate({ _id: movieId }, { $addToSet: { stars: { $each: starId } } }, { new: true, runValidators: true })
            .populate("producer").populate("director").populate("stars")
        if (!updateMovie) {
            return res.status(404).json({
                error: {
                    status: 404,
                    message: "This movie does not exist"
                }
            })
        }
        return res.status(200).json({
            _id: updateMovie._id,
            title: updateMovie.title,
            release: updateMovie.release,
            description: updateMovie.description,
            producer: updateMovie?.producer?.name,
            director: updateMovie?.director?.fullname,
            genres: updateMovie.genres,
            stars: updateMovie?.stars?.map(s => s?.fullname)
        })
    } catch (error) {
        return res.status(500).json({ message: "Lỗi server", error: error.message })
    }
})

router.post("/api/movie/create", async (req, res) => {
    try {
        const { title, release, description, producer, director, genres, stars } = req.body;

        // 1. Kiểm tra các trường bắt buộc trước (title, stars)
        if (!title || title.trim() === '') {
            return res.status(400).json({
                message: "Movie title is required"
            });
        }
        
        if (!stars || !Array.isArray(stars) || stars.length === 0) {
            return res.status(400).json({
                message: "Movie must have at least one star"
            });
        }
        
        // 2. Kiểm tra genres có hợp lệ không
        const validGenres = ["Action", "Drama", "Comedy", "Cartoon"];
        if (!Array.isArray(genres) || !genres.every(genre => validGenres.includes(genre))) {
            return res.status(400).json({
                message: "One or more genres are not supported"
            });
        }
        
        // 3. Kiểm tra các ID tham chiếu có tồn tại không
        const foundProducer = await Producer.findById(producer);
        if (!foundProducer) {
            return res.status(404).json({
                message: "Producer does not exist"
            });
        }
        
        const foundDirector = await Director.findById(director);
        if (!foundDirector) {
            return res.status(404).json({
                message: "Director does not exist"
            });
        }
        
        const foundStars = await Star.find({ _id: { $in: stars } });
        if (foundStars.length !== stars.length) {
            return res.status(404).json({
                message: "One or more stars do not exist"
            });
        }

        // 4. Tạo và lưu movie mới
        const newMovie = new Movie({
            title,
            release,
            description,
            producer,
            director,
            genres,
            stars
        });

        const savedMovie = await newMovie.save();
        
        // 5. Trả về kết quả thành công
        return res.status(201).json(savedMovie);

    } catch (error) {
        return res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
});

router.get("/api/movie/by-star/:starId", async(req, res) => {
    try {
        const starId = req.params.starId
        const foundStar = await Star.findById(starId)
        if(!foundStar){
            return res.status(404).json("Star does not found")
        }
        const movie = await Movie.find({stars: starId})
        return res.status(200).json(movie)
    } catch (error) {
        return res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
})
module.exports = router;