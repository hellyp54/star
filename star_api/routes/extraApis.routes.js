const express = require("express");
const router = express.Router();

const { auth } = require("../middleware/auth");
const { USER_TYPE: { ADMIN } } = require("../json/enums.json");

const { EXTRA_APIS: { VALIDATOR, APIS }, } = require("../controllers");


/* Post Apis */
router.post("/ytLink", auth({ usersAllowed: [ADMIN] }), VALIDATOR.createYtLink, APIS.createYtLink);
router.post("/public-api", auth({ usersAllowed: [ADMIN] }), VALIDATOR.createPublicApi, APIS.createPublicApi);
router.post("/newsEvent", auth({ usersAllowed: [ADMIN] }), VALIDATOR.createNewsEvent, APIS.createNewsEvent);
router.post("/contactUsDetails", auth({ usersAllowed: [ADMIN] }), VALIDATOR.createContactUsDetail, APIS.createContactUsDetail);
router.post("/contactForm", auth({ usersAllowed: ["*"], isTokenRequired: false }), VALIDATOR.createContactForm, APIS.createContactForm);


/* Get Apis */
router.get("/ytLink", VALIDATOR.fetchYtLinks, APIS.getYtLinks);
router.get("/public-api", VALIDATOR.fetchPublicApi, APIS.getPublicApi);
router.get("/newsEvent", VALIDATOR.fetchNewsEvents, APIS.getNewsEvents);
router.get("/contactUsDetails", VALIDATOR.fetchContactUsDetails, APIS.getContactUsDetails);
router.get("/contactForm", VALIDATOR.fetchContactForm, APIS.getContactForm);
router.get("/admin/dashboard", auth({ usersAllowed: [ADMIN] }), VALIDATOR.fetchContactForm, APIS.getAdminDashboardCounts);

/* Put Apis */
router.put("/ytLink/:id", auth({ usersAllowed: [ADMIN] }), VALIDATOR.updateYtLink, APIS.updateYtLink);
router.put("/newsEvent/:id", auth({ usersAllowed: [ADMIN] }), VALIDATOR.updateNewsEvent, APIS.updateNewsEvent);
router.put("/contactUsDetails/:id", auth({ usersAllowed: [ADMIN] }), VALIDATOR.updateContactUsDetail, APIS.updateContactUsDetail);

/* Delete Apis */
router.delete("/ytLink/:id", auth({ usersAllowed: [ADMIN] }), VALIDATOR.toggleActiveYtLink, APIS.deleteYtLink);
router.delete("/newsEvent/:id", auth({ usersAllowed: [ADMIN] }), VALIDATOR.toggleActiveNewsEvent, APIS.deleteNewsEvent);
router.delete("/contactUsDetails/:id", auth({ usersAllowed: [ADMIN] }), VALIDATOR.toggleActiveContactUsDetail, APIS.deleteContactUsDetail);


module.exports = router;
