import mongoose from "mongoose";

const climateModel = new mongoose.Schema({
 state : String,
grid_count: Number,
years : [Number],
});

const climateModelSchema = mongoose.model("merged_model_cmip6s", climateModel);

export default climateModelSchema;