const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            unique: true,
        },

        icon: {
            type: String,
            default: "Wrench",
            trim: true,
        },

        description: {
            type: String,
            required: true,
            trim: true,
        },

        color: {
            type: String,
            default: "blue",
            trim: true,
        },

        popular: {
            type: Boolean,
            default: false,
        },

        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

// Search active services efficiently
serviceSchema.index({ isActive: 1, popular: -1 });

module.exports = mongoose.model("Service", serviceSchema);