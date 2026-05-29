const express = require("express");
const path = require("path");
const app = express();
const cors = require("cors");
const session = require("express-session");

const dbConnect = require("./db/dbConnect");

const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");

dbConnect();

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

app.use(express.json());

app.use(
  session({
    secret: "photo-sharing-secret",
    resave: false,
    saveUninitialized: false,
  })
);

/**
 * Serve images từ backend
 */
app.use(
  "/images",
  express.static(path.join(__dirname, "images"))
);

app.use("/user", UserRouter);
app.use("/", PhotoRouter);

app.get("/", (req, res) => {
  res.send({
    message: "Hello from photo-sharing app API!",
  });
});

app.listen(8081, () => {
  console.log("Server running on port 8081");
});