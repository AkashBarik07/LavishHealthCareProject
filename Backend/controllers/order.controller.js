//1.first place the order then
//2.verify the order then
//3.user order from frontend then
//4.get list of all the order then
//5.update status of the order

import Order from "../models/order.model.js";
import User from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const placeOrder = asyncHandler(async(req, res) => {
    const frontend_url = CORS_ORIGIN;
    try{
        const newOrder = new Order({
            userId: req.body.userId,
            items: req.body.items,
            amount: req.body.amount,
            address: req.body.address
        });

        await newOrder.save();
        await User.findByIdAndUpdate(req.body.userId, {cartData: {}});

        const line_items = req.body.items.map((item) => ({
            price_data:{
                currency:"inr",
                product_data:{
                    name: item.name,
                },
                unit_amount: item.price * 100
            },
            quantity: item.quantity
        }));

        line_items.push({
            price_data: {
                currency: "inr",
                product_data: {
                    name: "Delivery Charges"
                },
                unit_amount: 200 
            },
            quantity: 1
        });

        const session = await stripe.checkout.sessions.create({
            line_items: line_items,
            mode: 'payment',
            success_url: `${frontend_url}/verify?success=true&orderId=${newOrder._id}`,
            cancel_url: `${frontend_url}/verify?success=false&orderId=${newOrder._id}`, 
        });

        return res.status(201).json(new ApiResponse(200, session.url, "Creating the session and placd the order successfully"));
    }
    catch(error){
        console.log(error);
        throw new ApiError(401, "Something went wrong while trying to place the order in order.controller")
    }
});

const verifyOrder = asyncHandler(async(req, res) => {
    const {orderId, success} = req.body;

    try {
        if(success == "true"){
            await Order.findByIdAndUpdate(orderId, {payment:true});
            res.json({success: true, message: "Paid"});
            return res.status(201).json(new ApiResponse(200, {}, "order has been paid"));
        }
        else{
            await orderModel.findByIdAndDelete(orderId);
            return res.status(305).json(new ApiResponse(305, {}, "Order hasn't been paid"));
        }
    } catch (error) {
       console.log(error);
       throw new ApiError(400, "Something went wrong while verifying the order");
    }
});

const userOrders = asyncHandler(async(req, res) => {
    try {
        const orders = await Order.find({userId: req.body.userId});
        return res.status(201).json(new ApiResponse(200, orders, "User orders successfully"));
    } catch (error) {
        console.log(error);
        throw new ApiError(400, "something went wrong while user giving the orders");
    }
});

const listOrders = asyncHandler(async(req, res) => {
    try {
        const orders = await orderModel.find({});
        return res.status(201).json(new ApiResponse(200, orders, "generate list of orders successfully"));
    } catch (error) {
        console.log(error);
        throw new ApiError(400, "something went wrong while generating all the list of orders in orders controller");
    }
})


export {
    placeOrder,
    verifyOrder,
    userOrders,
    listOrders,
}