// src/constants/errorCode.js

export const ErrorCode = {
    SUCCESS: 1000,
    INVALID_PARAM: 1001,
    USER_EXIST: 1002,
    USER_NOT_EXIST: 1003,
    INVALID_PASSWORD: 1004,
    SERVER_BUSY: 1005,

    NEED_LOGIN: 1006,
    INVALID_TOKEN: 1007,
    NOT_SAME_DEVICE: 1008,
    VOTE_TIMEOUT: 1009,
};

export const ErrorMessage = {
    [ErrorCode.SUCCESS]: "操作成功",
    [ErrorCode.INVALID_PARAM]: "请求参数错误",
    [ErrorCode.USER_EXIST]: "用户名已存在",
    [ErrorCode.USER_NOT_EXIST]: "用户名不存在",
    [ErrorCode.INVALID_PASSWORD]: "用户名或密码错误",
    [ErrorCode.SERVER_BUSY]: "服务繁忙",

    [ErrorCode.NEED_LOGIN]: "需要登录",
    [ErrorCode.INVALID_TOKEN]: "无效的token",
    [ErrorCode.NOT_SAME_DEVICE]: "账号已在其他设备登陆",
    [ErrorCode.VOTE_TIMEOUT]: "投票已经结束",
};
