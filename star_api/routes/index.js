const app = require("express")();
const { auth } = require("../middleware/auth");
const quoteRoutes = require("./quote.routes");
const offerRoutes = require("./offer.routes");
const orderRoutes = require("./order.routes");
const { USER_TYPE: { ADMIN } } = require("../json/enums.json");
app.get("/", (req, res) => res.send("Welcome to Koders Squad Base APIs!"));

app.use("/catalog", require("./starCatalog.routes"));

app.use("/role", require("./role.routes"));
app.use("/user", require("./user.routes"));
app.use("/fileUpload", require("./fileUpload.routes.js"));
app.use("/documentUpload", require("./documentUpload.routes.js"));
app.use("/holidayList", require("./holidayList.routes"));
app.use("/", require("./extraApis.routes.js"));
app.use("/admin/quotes", auth({ usersAllowed: [ADMIN] }), quoteRoutes);
app.use("/admin/offers", auth({ usersAllowed: [ADMIN] }), offerRoutes);
app.use("/admin/orders", auth({ usersAllowed: [ADMIN] }), require("./order.routes.js"));

app.use("/admin/products",auth({ usersAllowed: [ADMIN] }),require("./adminProduct.routes"));
module.exports = app;
