const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const dotenv = require("dotenv");
const routes = require("./routes");

dotenv.config();

const appConfig = require("./config/app.config");
// const connectDB = require("./config/db.config");

const app = express();

// connectDB();

app.use(bodyParser.json());

const corsOptions = {
  origin: function (origin, callback) {
    callback(null, true); 
  },
  methods: "GET,POST,PUT,DELETE",
  allowedHeaders: "Content-Type,Authorization",
  credentials: true,
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));

app.options("*", cors());

app.get("/", (req, res) => {
  res.send("Hello World!"); 
});

app.use("/api/v1", routes);

const port = appConfig.app.port;
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

module.exports = app;
