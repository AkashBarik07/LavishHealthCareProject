import FoodItem from "../models/food.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import fs from "fs";


//Adding the food items here
const addFood = asyncHandler(async(req, res) => {
    let image_filename = `${req.file.filename}`;

    const food = new FoodItem({
        foodname: req.body.foodname, 
        description: req.body.description, 
        price: req.body.price, 
        category: req.body.category, 
        image: image_filename   
    });

    try {
        await food.save();
        return res.status(201).json(new ApiResponse(200, food , "food added successfully"));
    } catch (error) {
        console.log(error);
        throw new ApiError(401, "something went wrong while adding the food");
    }
})


//get all the list of foods

const listFood = asyncHandler(async(req, res) => {
    try {
        const foods = await FoodItem.find({});
        return res.status(201).json(new ApiResponse(200, foods, "get here is list of all foods successfully"));
    } catch (error) {
        console.log(error);
        throw new ApiError(401, "something went wrong while try to getting list of all the foods");
    }
})

//remove the food items
const removeFood = asyncHandler(async(req, res) => {
    try {
        const food = await FoodItem.findById(req.body.id);
        fs.unlink(`uploads/${food.image}`, () => {})

        await FoodItem.findByIdAndDelete(req.body.id);
        return res.status(201).json(new ApiResponse(200, food, "removed the food item from the list successfully"));
    } catch (error) {
        console.log(error);
        throw new ApiError(401, "something went wrong while trying to remove the food from the list");
    }
})

export{
    addFood,
    listFood,
    removeFood,
}