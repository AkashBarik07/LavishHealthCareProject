import express from "express";
import multer from "multer";
import { Router } from "express";


import {addFood, listFood, removeFood} from "../controllers/food.controller.js";

const storage = multer.diskStorage({
    destination: "uploads",
    filename: (req, file, cb) => {
        return cb(null, `${Date.now()} ${file.originalname}`)
    }
})

const upload = multer({storage: storage});

const foodRouter = Router();

foodRouter.post("/add", upload.single("image"), addFood);
foodRouter.get("/list", listFood);
foodRouter.post("/remove", removeFood);


export default foodRouter;