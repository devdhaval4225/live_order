const Joi = require("joi");
const Order = require("../../model/order.model");
const errorMessage = require("../../common/errorMessage");
const { setKey, updateKey } = require("../../database/redis");


exports.createOrder = async (req, res) => {
    try {
        const { error } = orderCreateValidation.validate(req.body);
        if (error) {
            return res.status(400).json({ error: error.message });
        }

        const createObj = new Order(req.body)
        const orderData = await createObj.save()

        const key = `user:${req.user._id}_order:${orderData._id}`
        await setKey(key, JSON.stringify(orderData), 3600)

        res.status(200).json({
            message: "Order successfully",
            status: 200,
            order: orderData
        })

        const totalOrders = await Order.find().skip((1 - 1) * 10).limit(10)
        const tenOrderKey = `get_order_page:1|limit:10`
        await updateKey(tenOrderKey, JSON.stringify(totalOrders))

    } catch (error) {
        console.log("::user-order-create-ERROR::", error);
        res.status(500).json({
            message: "Something went wrong",
            status: 500
        })
    }
}


const orderCreateValidation = Joi.object({
    userId: Joi.string().required().error(new Error(errorMessage.USER_ID)),
    items: Joi.array()
        .items(
            Joi.object({
                name: Joi.string().required().error(new Error(errorMessage.ORDER_PRODUCT_NAME)),
                price: Joi.number().required().error(new Error(errorMessage.ORDER_PRICE)),
                qty: Joi.number().integer().required().error(new Error(errorMessage.ORDER_QTY)),
                subTotal: Joi.number().required().error(new Error(errorMessage.ORDER_SUB_TOTAL))
            })
        )
        .min(1)
        .required().error(new Error(errorMessage.EMAIL)),
    totalAmount: Joi.number().required().error(new Error(errorMessage.ORDER_TOTAL_AMOUNT))
});