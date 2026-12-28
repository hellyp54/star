module.exports = {
  ROLE: {
    APIS: require("./role/role.controller"),
    VALIDATOR: require("./role/role.validator"),
  },
  USER: {
    APIS: require("./user/user.controller"),
    VALIDATOR: require("./user/user.validator"),
  },
  EXTRA_APIS: {
    APIS: require("./extraApis/extraApis.controller"),
    VALIDATOR: require("./extraApis/extraApis.validator"),
  },
  HOLIDAY_LIST: {
    APIS: require("./holidayList/holidayList.controller"),
    VALIDATOR: require("./holidayList/holidayList.validator"),
  },
};
