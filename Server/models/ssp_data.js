import mongoose from "mongoose";

const ssp_data = new mongoose.Schema({
 state : String,
grid_count: Number,
years : [Number],
});

const SSPDataSchema = mongoose.model("ssp_models", ssp_data);

export default SSPDataSchema;