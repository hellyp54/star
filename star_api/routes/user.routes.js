const express = require("express");
const router = express.Router();

const { auth } = require("../middleware/auth");
const { USER_TYPE: { ADMIN } } = require("../json/enums.json");

const { USER: { VALIDATOR, APIS }, } = require("../controllers");


/* Post Apis */
router.post("/signup", VALIDATOR.signup, APIS.signUp);
router.post("/signin", VALIDATOR.signIn, APIS.signIn);
// router.post("/check-mobileNo", VALIDATOR.checkMobileno, APIS.checkMobileno);
// router.post("/check-email", VALIDATOR.emailChecker, APIS.);
// Controller/validator both read req.params.token — this route previously had
// no :token segment at all, so the endpoint could never be called successfully.
router.post("/refreshToken/:token", VALIDATOR.refreshToken, APIS.refreshToken);
// forgot: request a reset link (always same generic response). reset-password:
// actually set the new password, given the token from that link's email.
router.post("/forgot", VALIDATOR.forgot, APIS.forgotPassword);
router.post("/reset-password", VALIDATOR.resetPasswordWithToken, APIS.resetPasswordWithToken);
router.post("/verifyOtp", VALIDATOR.verifyOtp, APIS.verifyOtp);
router.post("/changePassword", auth({ usersAllowed: ["*"] }), VALIDATOR.changePassword, APIS.changePassword);


/* Put Apis */
router.put("/update/:id", auth({ usersAllowed: ["*"] }), VALIDATOR.update, APIS.updateProfile);
router.put("/toggleActive/:id", auth({ usersAllowed: [ADMIN] }), VALIDATOR.toggleActive, APIS.toggleUserActive)


/* Get Apis */
router.get("/admin/dashboard",auth({ usersAllowed: [ADMIN] }),(req, res) => {

        return res.json({
            success: true,
            message: "Admin access granted",
            user: {
                id: req.user.id,
                email: req.user.email,
                role: req.user.role.name
            }
        });

    }
);
router.get("/", auth({ usersAllowed: [ADMIN] }), VALIDATOR.fetch, APIS.listUsers);
router.get("/me", auth({ usersAllowed: ["*"] }), APIS.getUserProfile);


module.exports = router;
