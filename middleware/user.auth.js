require("dotenv").config();
const jwt = require("jsonwebtoken");
const User = require("../model/user.model");

exports.verifyUser = async (req, res, next) => {
    try {

        const Token = req.cookies.jwt
        if (Token) {

            const decoded = jwt.verify(Token, process.env.USER_AUTH_TOKEN);
            const userdata = await User.findById({ _id: decoded.data });

            if (userdata) {
                const decryptToken = userdata.tokens.filter((v) => v.token == Token);
                if (decryptToken.length > 0) {
                    req.user = userdata;
                    if (Token == decryptToken[0]["token"]) {
                        next();
                    } else {
                        res.status(401).json({
                            message: "UNAUTHORIZED",
                            status: 401
                        })
                    }
                } else {
                    res.status(401).json({
                        message: "Please login again",
                        status: 401
                    })
                }

            } else {
                res.status(404).json({
                    message: "DATA NOT FOUND!",
                    status: 404
                })

            }
        } else {
            res.status(403).json({
                message: "FORBIDEN",
                status: 403
            })
        }
    } catch (error) {
        console.log("ERROR::", error);
        res.status(500).json({
            message: "SOMETHING WENT WRONG",
            status: 500
        })
    }
}