const User = require("../../model/user.model");
const Joi = require("joi");
const errorMessage = require("../../common/errorMessage");
const bcrypt = require("bcrypt");

exports.register = async (req, res) => {
    try {
        const { error } = registrationValidationSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ error: error.message });
        }
        const { email, name, password } = req.body;
        const checkEmail = await User.findOne({ email: email });
        if (checkEmail == null) {
            const hashedPassword = await bcrypt.hash(password, 10);

            const insertUser = new User({
                email: email,
                name: name,
                password: hashedPassword
            });
            await insertUser.save();
            res.status(201).json({
                message: "Registration is successfully",
            })
        } else {
            res.status(404).json({
                message: "Email already exitst.",
            })
        }

    } catch (error) {
        console.log("::user-insert-ERROR::", error);
        res.status(500).json({
            message: "SOMETHING WENT WRONG",
            status: 500
        })
    }
};

const registrationValidationSchema = Joi.object().keys({
    name: Joi.string()
        .max(100)
        .error(new Error(errorMessage.NAME))
        .required(),
    email: Joi.string()
        .min(3)
        .max(100)
        .email()
        .error(new Error(errorMessage.EMAIL))
        .required(),
    password: Joi.string()
        .min(8)
        .max(48)
        .error(new Error(errorMessage.PASSWORD_ISSUE))
        .required(),
})