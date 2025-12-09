const Order = require("../../model/order.model");
const { setKey, getKey } = require("../../database/redis");


exports.getAllOrder = async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query

        const key = `get_order_page:1|limit:10`
        if (key == `get_order_page:${page}|limit:${limit}`) {
            const getCashOrders = await getKey(key);
            let resObj
            if (getCashOrders) {
                resObj = JSON.parse(getCashOrders);
            } else {
                const findOrders = await Order.find().skip((1 - 1) * 10).limit(10)
                await setKey(key, JSON.stringify(findOrders), 3600)
                resObj = findOrders
            }
            return res.status(200).json({
                message: "Order successfully",
                status: 200,
                limit: 10,
                page: 1,
                orders: resObj
            })

        } else {
            const getOrders = await Order.find().skip((page - 1) * limit).limit(limit)
            return res.status(200).json({
                message: "Order successfully",
                status: 200,
                limit: limit,
                page: page,
                orders: getOrders
            })
        }

    } catch (error) {
        console.log("::user-order-create-ERROR::", error);
        res.status(500).json({
            message: "Something went wrong",
            status: 500
        })
    }
}