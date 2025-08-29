//1.add items to user cart then
//2. remove items from user cart then
//3.fetch user cart data

import User from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";


const addToCart = asyncHandler(async (req, res) => {
    try {
        let userData = await User.findById(req.body.userId);
        let cartData = await userData.cartData;

        if(!cartData[req.body.itemId]){
            cartData[req.body.itemId] = 1;
        }
        else{
            cartData[req.body.itemId] += 1;
        }
        const user = await User.findByIdAndUpdate(req.body.userId, {cartData});
        return res.status(201).json(new ApiResponse(200, user, "added to cart successfully"));

    } catch (error) {
        console.log(error);
        throw new ApiError(400, "something went wrong while added to cart in cart controller");
    }
});

const removeFromCart = asyncHandler(async(req, res) => {
    try{
        let userData = await User.findById(req.body.userId);
        let cartData = await userData.cartData;

        if(cartData[req.body.itemId] > 0){
            cartData[req.body.itemId] -= 1;
        }
        const user = await User.findByIdAndUpdate(req.body.userId, {cartData});
        return res.status(201).json(new ApiResponse(200, user, "removed from cart successfully"));
    }
    catch (error) {
        console.log(error);
        throw new ApiError(400, "something went wrong while removing from cart in cart controller");
    }
});

const getCart = asyncHandler(async(req, res) => {
    try {
        let userData = await User.findById(req.body.userId);
        let cartData = await userData.cartData;
        return res.status(201).json(new ApiResponse(200, cartData, "getting data from getCart successfully"));
    } catch (error) {
        console.log(error);
        throw new ApiError(400, "something went wrong while doing getCart from cart in cart controller");
    }
})

export {
    addToCart,
    removeFromCart,
    getCart
}