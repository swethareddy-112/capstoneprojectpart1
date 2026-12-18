// 1. Initialise Express
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
// Load .env file
process.loadEnvFile(".env");

const app = express();
const PORT = 5000;

// 2. JSON Middleware
app.use(express.json());
// 3. Enable CORS
app.use(cors({
    origin: "http://localhost:3000"
}));
// 4. Connect to MongoDB
mongoose.connect("mongodb+srv://swethareddyyellaturu_db_user:0fXD7HInzhJb4nBF@cluster0.qxuhexk.mongodb.net/server")
.then(() => {
    console.log("MongoDB connected successfully!");

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
})
.catch(err => console.log(err));
 // 5. Create User Schema
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true,
        select: false
    }
}, {
    timestamps: true
}); 
// 6. Create User Model
const User = mongoose.model("User", userSchema);


// 7. Create Medicine Schema
const medicineSchema = new mongoose.Schema({
    medicineName: {
        type: String,
        required: true
    },
    dosage: {
        type: String,
        required: true
    },
    date: {
        type: Date,
        required: true
    },
    time: {
        type: String,
        required: true,
        match: /^([01]\d|2[0-3]):[0-5]\d$/
    },
    notes: {
        type: String,
        default: ""
    },
    status: {
        type: String,
        enum: ["Pending", "Taken"],
        default: "Pending"
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
}, {
    timestamps: true
});
 // 8. create medicine model
const Medicine = mongoose.model("Medicine", medicineSchema);
 // 9.Health check  
app.get("/", (req, res) => {
    res.send("Medicine Reminder App is running successfully!");
});
 // 10. Add Medicine
 app.post("/medicines", async (req, res) => {
    try {
        const medicine = new Medicine(req.body);
        const result = await medicine.save();

        res.status(201).json({
            message: "Medicine added successfully",
            data: result
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});
 //11.fetch all medicines
 app.get("/medicines", async (req, res) => {
    try {
        const output = await Medicine.find();
        res.json(output);

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});
// 12.fetch medicines by id
app.get("/medicines/:id", async (req, res) => {
    try {
        const medicine = await Medicine.findById(req.params.id);

        if (!medicine) {
            return res.status(404).json({
                error: "Medicine not found"
            });
        }

        res.json(medicine);

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});
 //13.delete medicine by id
 app.delete("/medicines/:id", async (req, res) => {
    try {
        const result = await Medicine.findByIdAndDelete(
            req.params.id
        );

        if (!result) {
            return res.status(404).json({
                error: "Medicine not found"
            });
        }

        res.json({
            message: "Medicine deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});
//14.mark medicine as taken
app.patch("/medicines/:id/taken", async (req, res) => {
    try {
        const result = await Medicine.findByIdAndUpdate(
            req.params.id,
            { status: "Taken" },
            { new: true, runValidators: true }
        );

        if (!result) {
            return res.status(404).json({
                error: "Medicine not found"
            });
        }

        res.json({
            message: "Medicine marked as Taken",
            data: result
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});
// register
// 10. Register User
app.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                error: "All fields are required"
            });
        }

        const existingUser = await User.findOne({
            email: email
        });

        if (existingUser) {
            return res.status(400).json({
                error: "Email already exists"
            });
        }

        const user = new User({
            name: name,
            email: email,
            password: password
        });

        const result = await user.save();

        res.status(201).json({
            message: "User registered successfully",
            data: result
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});
// login details
// 11. Login User
app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({
            email: email
        }).select("+password");

        if (!user) {
            return res.status(404).json({
                error: "User not found"
            });
        }

        if (user.password !== password) {
            return res.status(401).json({
                error: "Invalid password"
            });
        }

        res.json({
            message: "Login successful",
            data: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});