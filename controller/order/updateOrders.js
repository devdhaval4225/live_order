const Joi = require("joi");
const Order = require("../../model/order.model");
const errorMessage = require("../../common/errorMessage");
const { getKey, updateKey } = require("../../database/redis");


exports.updateOrder = async (req, res) => {
    try {
        const { id, status } = req.params

        const updateRedisKey = `user:${req.user._id}_order:${id}`
        const getData = await getKey(updateRedisKey);


        const { error } = orderUpdateValidation.validate({ id, status });
        if (error) {
            return res.status(400).json({ error: error.message });
        }
        if (!["dispatched", "delivered"].includes(status)) {
            return res.status(400).json({
                error: "Please provide a valid status update",
                valid: ["pending", "dispatched", "delivered"]
            });
        }
        const getOrders = getData ? JSON.parse(getData) : await Order.findOne({ _id: id })

        if (getOrders == null) {
            res.status(200).json({
                message: "Order not exits",
                status: 400,
            })
        } else {

            const updateOrder = await Order.findByIdAndUpdate(
                { _id: id },
                { status: status },
                { new: true }
            )

            await updateKey(updateRedisKey, JSON.stringify(updateOrder))

            io.emit("orderUpdated", {
                order: updateOrder,
                name: req.user.name,
                email: req.user.email,
                userid: req.user._id,
                time: new Date().toISOString()
            });
            res.status(200).json({
                message: "Order successfully updated",
                status: 200,
                orders: updateOrder
            })
        }
        const totalOrders = await Order.find().skip((1 - 1) * 10).limit(10)
        const key = `get_order_page:1|limit:10`
        await updateKey(key, JSON.stringify(totalOrders))

    } catch (error) {
        console.log("::user-order-update-ERROR::", error);
        res.status(500).json({
            message: "Something went wrong",
            status: 500
        })
    }
}

const orderUpdateValidation = Joi.object({
    id: Joi.string()
        .error(new Error(errorMessage.ORDER_ID))
        .required(),
    status: Joi.string()
        .error(new Error(errorMessage.ORDER_STATUS))
        .required(),
});