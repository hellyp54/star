require("dotenv").config();
require("express-async-errors");

const express = require("express");
const cookieParser = require("cookie-parser");
const logger = require("morgan");
const cors = require("cors");
const path = require("path");
const apiResponse = require("./utils/api.response");
const errorHandler = require("./middleware/error.handler");
const { CHECKOUT } = require("./controllers");

const app = express();
app.use(cors({ origin: "*" }));
app.use(logger("dev"));

// Stripe requires the raw, unparsed request body to verify webhook signatures,
// so this is registered ahead of express.json() and only applies to this exact path.
// app.post("/api/v1/stripe/webhook", express.raw({ type: "application/json" }), CHECKOUT.APIS.handleStripeWebhook);

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(__dirname + "/public/images"));
app.use("/api/v1", require("./routes/index"));

app.use((req, res) =>
  apiResponse.NOT_FOUND({ res, message: "Oops! Looks like you're lost." }),
);

app.use(errorHandler);
module.exports = app;
