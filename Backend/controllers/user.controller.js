import User from "../models/user.model.js";

import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import {asyncHandler} from "../utils/asyncHandler.js";


const generateAccessAndRefreshToken = async(userId) => {
    try {
        const user = await User.findById(userId);
        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();

        user.refreshToken = refreshToken;
        await user.save({validateBeforeSave: false});

        return { accessToken, refreshToken };
    } catch (error) {
        throw new ApiError(500, "something went wrong while generating tokens");
    }
}

const registerUser = asyncHandler(async (req, res) => {
    //get user details from frontend
    //validation - not empty
    //check if user is already exists
    //creat user object - create entry in db
    //remove password and refresh token field from response
    //check for user creation 
    //return res

    const { username, email, password} = req.body;

    if(username === ""){
        throw new ApiError(400, "Full name is required");
    }    
    if(
        [username, email, password].some((field) => field?.trim() === "")
    ){
      throw new ApiError(400, "All fields are requireds");
    }

    const existedUser = await User.findOne({
        email
    });

    if(existedUser){
        throw new ApiError(409, "user with email or username already exists");
    }

    const user = await User.create({
        username: username.toLowerCase(),
        email,
        password,
    });    

    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    )

    if(!createdUser){
        throw new ApiError(500, "something went wrong while registering the user");
    }

    return res.status(201).json(new ApiResponse(200, createdUser, "user registered successfully"));
});

const loginUser = asyncHandler(async(req , res) => {
    //first get the data from req.body
    //check if it's present or not
    //check the password
    //then generate accesstoken and refreshtoken
    //then login with the help of userid
    const {email, password} = req.body;
    
    if(!email || !password){
        throw new ApiError(400, "Email or password are required");
    }

    const user = await User.findOne({email});

    if(!user){
        throw new ApiError(404, "User not found");
    }

    const isPasswordCorrect = await user.isPasswordCorrect(password);
    if(!isPasswordCorrect){
        throw new ApiError(401, "Invalid password matching");
    }

    const {accessToken, refreshToken} = await generateAccessAndRefreshToken(user._id);

    const loggedInUser = await User.findById(user._id).select(
        "-password -refreshToken"
    );
    
    if(!loggedInUser){
        throw new ApiError(500, "something went wrong while logging in the user");
    }

    const options = {
        httpOnly: true,
        secure: true
    }

    return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
        new ApiResponse(
            200, 
            {
                user: loggedInUser,
                accessToken,
                refreshToken
            },
            "user logged in successfully"
        )
    )
});

const logoutUser = asyncHandler(async(req, res) => {
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $set: {
                refreshToken: undefined
            }
        },
        {new: true}
    )
    const options = {
        httpOnly: true,
        secure: true,
    }

    return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, {}, "User logged out successfully"));
});

const refreshAccessToken = asyncHandler(async(req, res) => {
    const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken;
    if(!incomingRefreshToken){
        throw new ApiError(401, "Unauthorized request");
    }

    const decodedToken = jwt.verify(
      incomingRefreshToken,
      process.env.REFRESH_TOKEN_SECRET
    );

    const user = await User.findById(decodedToken?._id);
    if(!user){
        throw new ApiError(401, "Invalid refresh token");
    }

    if(incomingRefreshToken !== user?.refreshToken){
        throw new ApiError(401, "Refresh token is expired or used");
    }

    //if everything is ok then create a new refreshtoken and update it

    const {accessToken, newRefreshToken} = await generateAccessAndRefreshToken(user._id);

    const options = {
      httpOnly: true,
      secure: true,
    };

    return res
      .status(200)
      .cookie("accessToken", accessToken, options)
      .cookie("refreshToken", newRefreshToken, options)
      .json(
        new ApiError(
          200,
          {
            accessToken: accessToken,
            refreshToken: newRefreshToken
          },
          "Access token refreshed"
        )
      );
});


export {
    registerUser,
    loginUser,
    logoutUser,
    generateAccessAndRefreshToken,
    refreshAccessToken
}