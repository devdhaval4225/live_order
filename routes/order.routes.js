const router = require('express').Router();
const { verifyUser } = require("../middleware/user.auth");


const { createOrder } = require("../controller/order/createOrder");
const { getAllOrder } = require("../controller/order/getAllOrders");
const { updateOrder } = require("../controller/order/updateOrders");


router.post('/', verifyUser, createOrder);
router.get('/', verifyUser, getAllOrder);
router.put('/:id/:status', verifyUser, updateOrder);


module.exports = router;
