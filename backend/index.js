const express = require("express");
const app = express();
const studentRoutes = require("./routes/studentRoutes.js");
const courseRoutes = require("./routes/courseRoutes.js");
const userRoutes = require("./routes/userRoutes.js");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
dotenv.config();
const PORT = process.env.PORT || 8000;

const connectDB = require("./database.js");

connectDB();

app.use(express.json());
app.use(cors());

// One-time migration: drop legacy unique index on students teacherID (if present)
mongoose.connection.once('open', async () => {
    try {
        const coll = mongoose.connection.db.collection('students');
        const indexes = await coll.indexes();
        const teacherIdx = indexes.find(i => i.name === 'teacherID_1' && i.unique);
        if (teacherIdx) {
            await coll.dropIndex('teacherID_1');
            console.log('Dropped legacy unique index: students teacherID_1');
        }
    } catch (e) {
        console.warn('Index check/drop skipped:', e.message);
    }
});

app.use('/user', userRoutes);
app.use('/student', studentRoutes);
app.use('/course', courseRoutes);

app.listen(PORT,()=>{
    console.log(`server is listening at the port ${PORT}`);
});
