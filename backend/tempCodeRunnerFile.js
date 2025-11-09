const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();

app.use(cors());
app.use(bodyParser.json());
const authRoutes = require('./routes/auth');
app.use('/api', authRoutes);

// API routes
app.use("/api/alumni", require("./routes/alumni"));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/profile", require("./routes/profile"));
app.use("/api/messages", require("./routes/messages"));
app.use("/api/events", require("./routes/events"));
app.use("/api/announcements", require("./routes/announcements"));

// Root endpoint
app.get("/", (req, res) => {
  res.send("Alumni Portal Backend is running.");
});

// Start server
app.listen(3000, () => console.log("Server started on port 3000"));
