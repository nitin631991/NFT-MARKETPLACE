const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { int, string } = require('hardhat/internal/core/params/argumentTypes');
require('dotenv').config();

const app = express();
// CORS configuration
app.use(cors({
    origin: '*',
    // methods: ['GET', 'POST'],
}));

// Middleware
app.use(express.json());
app.use(cors());

// Connect to MongoDB
mongoose.connect("mongodb://localhost:27017/nftmarketplace"
    , {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    })
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.log(err));

// Schema and Model
const LikeSchema = new mongoose.Schema({
    nftid: { type: String, require: true },
    address: { type: String },
    like: { type: Boolean },

});

const NftSchema = new mongoose.Schema({
    newTokenId: { type: String, require: true },
    name: { type: String },
    price: { type: String },
    description: { type: String },
    category: { type: String },

});

const Like = mongoose.model('Like', LikeSchema);
const Nft = mongoose.model('Nft', NftSchema);

// Routes
app.get('/api/items', async (req, res) => {
    const address = req.query.address; // Retrieve address from query params
    console.log("Address:", address);

    try {
        const items = await Like.find();
        const totalLikes = await Like.aggregate([
            {
                $match: { like: true } // Filter documents where like is true
            },
            {
                $group: {
                    _id: "$nftid", // Group by nftid
                    totalLikes: { $sum: 1 } // Count the number of likes for each nftid
                }
            }
        ]);
        return res.json({ item: items, totalLikes: totalLikes })
    } catch (error) {
        res.status(500).json({ error: "An error occurred while fetching items" });
    }
});


app.get('/api/getnftData', async (req, res) => {

    try {
        const items = await Nft.find();
        return res.json({ item: items })
    } catch (error) {
        res.status(500).json({ error: "An error occurred while fetching items" });
    }
});



app.post('/api/saveLike', async (req, res) => {
    const { address, like, nftid } = req.body;
    console.log(req.body);

    try {
        const data = await Like.findOneAndUpdate(
            { address: address, nftid: nftid },  // Find by address
            { $set: { like: like, nftid: nftid, address: address } }, // Ensure address is stored
            { upsert: true, new: true } // Create new if not exist & return updated doc
        );

        return res.json({ success: true, data: data });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, error: 'Internal server error' });
    }
});



app.post('/api/saveNftData', async (req, res) => {
    try {
        const nftData = new Nft(req.body);
        const savedData = await nftData.save(req.body);

        return res.json({ data: savedData });

    } catch (error) {
        console.log(error);

    }
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
