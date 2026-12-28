const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const axios = require('axios');

module.exports = {

    hashPassword: async ({ password }) => {
        console.log("🚀 ~ hashPassword: ~ password:", password)

        const hash = await bcrypt.hash(password, 10);
        return hash;

    },

    generateToken: ({ data, isRefresh = false }) => {

        const token = jwt.sign(data, isRefresh ? process.env.REFRESH_TOKEN_SECRET : process.env.ACCESS_TOKEN_SECRET, { expiresIn: isRefresh ? process.env.REFRESH_TOKEN_EXPIRES_IN : process.env.ACCESS_TOKEN_EXPIRES_IN });
        return token;

    },

    decodeToken: ({ token, isRefresh = false }) => {

        const decoded = jwt.verify(token, isRefresh ? process.env.REFRESH_TOKEN_SECRET : process.env.ACCESS_TOKEN_SECRET);
        return decoded;

    },

    comparePassword: async ({ password, hash }) => {

        const isPasswordMatch = await bcrypt.compare(password, hash);
        return isPasswordMatch;

    },

    sendOtp: async ({ mobile }) => {
        // generate otp 6 digit
        const otp = Math.floor(100000 + Math.random() * 900000);

        const data = JSON.stringify({
            "OTP": otp
        });

        const config = {
            method: 'post',
            url: `https://control.msg91.com/api/v5/otp?otp_expiry=5&template_id=${process.env.MSG91_TEMPLATE_ID}&mobile=91${mobile}&authkey=${process.env.MSG91_AUTH_KEY}&realTimeResponse=1`,
            headers: {
                'Content-Type': 'application/JSON',
            },
            data: data
        };

        const response = await axios(config);
        if(response.data.type === "error" 
        || response.data.type !== "success"
        ) return { success: false, data: response.data };
        return { success: true, otp };
    },

};