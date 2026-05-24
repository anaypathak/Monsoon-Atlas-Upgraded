import mongoose from "mongoose";

const meanRainfall = new mongoose.Schema({
 state : String,
 years : [Number],
 mean: [Number],
 variability: [Number]
});

const MeanRainfallschema = mongoose.model("mean_average_rainfall_years", meanRainfall);

export default MeanRainfallschema;