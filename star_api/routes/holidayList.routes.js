const express = require("express");
const router = express.Router();

const { auth } = require("../middleware/auth");

const {
    USER_TYPE: { ADMIN }
} = require("../json/enums.json");

const {
    HOLIDAY_LIST: { VALIDATOR, APIS }
} = require("../controllers");


/* POST API - Add Holiday */

router.post(
    "/",
    auth({ usersAllowed: [ADMIN] }),
    VALIDATOR.createHoliday,
    APIS.createHoliday
);

// GET ALL HOLIDAY
router.get(
    "/",
    APIS.getAllHolidays
);

// console.log("HOLIDAY VALIDATORS:", Object.keys(VALIDATOR));
// console.log("HOLIDAY APIS:", Object.keys(APIS));
// GET HOLIDAY BY ID - PUBLIC
router.get(
    "/:id",
    VALIDATOR.holidayId,
    APIS.getHolidayById
);


// UPDATE HOLIDAY - ADMIN ONLY
router.put(
    "/:id",
    auth({ usersAllowed: [ADMIN] }),
    VALIDATOR.updateHoliday,
    APIS.updateHoliday
);


// DELETE HOLIDAY - ADMIN ONLY
router.delete(
    "/:id",
    auth({ usersAllowed: [ADMIN] }),
    VALIDATOR.holidayId,
    APIS.deleteHoliday
);

module.exports = router;