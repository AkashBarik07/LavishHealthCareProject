import mongoose from "mongoose";

const addressSchema = new mongoose.Schema({
    firstname: { 
        type: String, 
        required: true 
    },
    lastname: { 
        type: String, 
        required: true 
    },
    email: { 
        type: String, 
        required: true 
    },
    street: { 
        type: String, 
        required: true 
    },
    city: { 
        type: String, 
        required: true 
    },
    state: { 
        type: String, 
        required: true 
    },
    zipcode: { 
        type: String, 
        required: true 
    },
    country: { 
        type: String, 
        required: true 
    },
    phone: { 
        type: String, 
        required: true 
    }
}, { _id: false });
//Here doing _id : false, because if i dont want _id in address for that


const orderSchema = new mongoose.Schema({
    userId: { 
        type: String, 
        required: true 
    },
    items: [{
        _id: { 
            type: mongoose.Schema.Types.ObjectId, 
            required: true 
        },
        name: { 
            type: String, 
            required: true 
        },
        price: { 
            type: Number, 
            required: true 
        },
        quantity: { 
            type: Number, 
            required: true 
        }
    }],
    amount: { 
        type: Number, 
        required: true 
    },
    address: { 
        type: addressSchema, 
        required: true 
    },
    status: { 
        type: String, 
        default: "Food Processing" 
    },
    date: { 
        type: Date, 
        default: Date.now 
    }, 
    payment: { 
        type: Boolean, 
        default: false 
    }
});


const Order = mongoose.models.order || mongoose.model("order", orderSchema);
export default Order;