const express = require('express');
const { OAuth2Client } = require('google-auth-library');
const { MongoClient } = require('mongodb');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

const CLIENT_ID = '72133130644-vsqdgs7oh6rmbsofqe88phigr1dmbo0g.apps.googleusercontent.com'; // Replace with your Client ID from Google Cloud
const client = new OAuth2Client(CLIENT_ID);
const uri = 'mongodb+srv://miraj0072004:MageMongoPasswordEka123$@whohasthebiggestbraincl.wjhphiy.mongodb.net/?retryWrites=true&w=majority&appName=WhoHasTheBiggestBrainCluster'; // Replace with your MongoDB Atlas URI
const dbName = 'brainGame';

async function verifyToken(idToken) {
    const ticket = await client.verifyIdToken({
        idToken,
        audience: CLIENT_ID,
    });
    return ticket.getPayload();
}

app.post('/api/auth/google', async (req, res) => {
    try {
        const payload = await verifyToken(req.body.idToken);
        res.json({ user: { id: payload.sub, email: payload.email, name: payload.name } });
    } catch (error) {
        res.status(401).json({ error: 'Invalid token' });
    }
});

app.post('/api/score', async (req, res) => {
    const mongoClient = new MongoClient(uri);
    try {
        await mongoClient.connect();
        const db = mongoClient.db(dbName);
        const scores = db.collection('scores');
        await scores.updateOne(
            { userId: req.body.userId },
            { $set: { score: req.body.score, timestamp: new Date() } },
            { upsert: true }
        );
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Failed to save score' });
    } finally {
        await mongoClient.close();
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));